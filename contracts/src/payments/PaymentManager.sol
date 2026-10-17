// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "../access/RoleAccessControl.sol";
import "../assets/AssetRegistry.sol";
import "../pools/InvestmentPool.sol";

contract PaymentManager is Pausable {
    struct RepaymentBucket {
        uint256 principal;
        uint256 interest;
        uint256 total;
    }

    IERC20 public immutable settlementToken;
    RoleAccessControl public immutable accessControl;
    InvestmentPool public immutable investmentPool;
    AssetRegistry public immutable assetRegistry;

    mapping(bytes32 => RepaymentBucket) public repaymentsByAsset;
    mapping(bytes32 => mapping(address => uint256)) public claimedByAssetAndInvestor;
    mapping(bytes32 => mapping(address => bool)) public investorRegistered;
    mapping(bytes32 => address[]) private investorsByAsset;

    event RepaymentDeposited(bytes32 indexed assetId, uint256 amount);
    event PaymentDistributed(bytes32 indexed assetId, uint256 principalAmount, uint256 interestAmount);
    event EarningsClaimed(bytes32 indexed assetId, address indexed investor, uint256 amount);

    constructor(
        address accessControlAddress,
        address assetRegistryAddress,
        address investmentPoolAddress,
        address settlementTokenAddress
    ) {
        accessControl = RoleAccessControl(accessControlAddress);
        assetRegistry = AssetRegistry(assetRegistryAddress);
        investmentPool = InvestmentPool(investmentPoolAddress);
        settlementToken = IERC20(settlementTokenAddress);
    }

    modifier onlySettlerOrOperator() {
        require(
            accessControl.hasRole(accessControl.SETTLER_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
            "missing settler/operator role"
        );
        _;
    }

    function depositRepayment(bytes32 assetId, uint256 amount) external onlySettlerOrOperator whenNotPaused {
        require(amount > 0, "invalid amount");
        AssetRegistry.AssetRecord memory asset = assetRegistry.getAsset(assetId);
        require(asset.status == AssetRegistry.AssetStatus.Active, "asset not active");

        settlementToken.transferFrom(msg.sender, address(this), amount);
        repaymentsByAsset[assetId].total += amount;
        emit RepaymentDeposited(assetId, amount);
    }

    function distributePayments(bytes32 assetId) external onlySettlerOrOperator whenNotPaused {
        uint256 total = repaymentsByAsset[assetId].total;
        require(total > 0, "nothing to distribute");

        uint256 principalAmount = (total * 80) / 100;
        uint256 interestAmount = total - principalAmount;
        repaymentsByAsset[assetId].principal += principalAmount;
        repaymentsByAsset[assetId].interest += interestAmount;
        repaymentsByAsset[assetId].total = 0;

        emit PaymentDistributed(assetId, principalAmount, interestAmount);
    }

    function registerInvestor(bytes32 assetId, address investor) external onlySettlerOrOperator {
        require(investor != address(0), "invalid investor");
        if (!investorRegistered[assetId][investor]) {
            investorRegistered[assetId][investor] = true;
            investorsByAsset[assetId].push(investor);
        }
    }

    function claimEarnings(bytes32 assetId) external whenNotPaused {
        _registerIfNeeded(assetId, msg.sender);
        uint256 totalInvested = investmentPool.totalInvestedByAsset(assetId);
        require(totalInvested > 0, "no investment pool");

        uint256 investorAmount = investmentPool.investedByAssetAndUser(assetId, msg.sender);
        require(investorAmount > 0, "no share");

        uint256 distributable = repaymentsByAsset[assetId].principal + repaymentsByAsset[assetId].interest;
        uint256 grossClaim = (distributable * investorAmount) / totalInvested;
        uint256 alreadyClaimed = claimedByAssetAndInvestor[assetId][msg.sender];
        require(grossClaim > alreadyClaimed, "nothing claimable");

        uint256 payout = grossClaim - alreadyClaimed;
        claimedByAssetAndInvestor[assetId][msg.sender] = grossClaim;
        settlementToken.transfer(msg.sender, payout);
        emit EarningsClaimed(assetId, msg.sender, payout);
    }

    function getInvestors(bytes32 assetId) external view returns (address[] memory) {
        return investorsByAsset[assetId];
    }

    function pause() external onlySettlerOrOperator {
        _pause();
    }

    function unpause() external onlySettlerOrOperator {
        _unpause();
    }

    function _registerIfNeeded(bytes32 assetId, address investor) internal {
        if (!investorRegistered[assetId][investor]) {
            investorRegistered[assetId][investor] = true;
            investorsByAsset[assetId].push(investor);
        }
    }
}
