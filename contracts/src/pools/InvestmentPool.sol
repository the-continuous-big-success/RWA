// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "../access/RoleAccessControl.sol";
import "../assets/AssetRegistry.sol";

contract InvestmentPool is Pausable {
    IERC20 public immutable settlementToken;
    RoleAccessControl public immutable accessControl;
    AssetRegistry public immutable assetRegistry;

    mapping(bytes32 => uint256) public fundingCapByAsset;
    mapping(bytes32 => uint256) public totalInvestedByAsset;
    mapping(bytes32 => mapping(address => uint256)) public investedByAssetAndUser;
    mapping(bytes32 => bool) public secondaryMarketEnabled;

    event AssetFunded(bytes32 indexed assetId, address indexed investor, uint256 amount);
    event AssetWithdrawn(bytes32 indexed assetId, address indexed investor, uint256 amount);
    event FundingCapUpdated(bytes32 indexed assetId, uint256 cap);
    event SecondaryMarketModeUpdated(bytes32 indexed assetId, bool enabled);

    constructor(address accessControlAddress, address assetRegistryAddress, address settlementTokenAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
        assetRegistry = AssetRegistry(assetRegistryAddress);
        settlementToken = IERC20(settlementTokenAddress);
    }

    modifier onlyAdminOrOperator() {
        require(
            accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender),
            "missing admin/operator role"
        );
        _;
    }

    function setFundingCap(bytes32 assetId, uint256 cap) external onlyAdminOrOperator {
        fundingCapByAsset[assetId] = cap;
        emit FundingCapUpdated(assetId, cap);
    }

    function setSecondaryMarketEnabled(bytes32 assetId, bool enabled) external onlyAdminOrOperator {
        secondaryMarketEnabled[assetId] = enabled;
        emit SecondaryMarketModeUpdated(assetId, enabled);
    }

    function invest(bytes32 assetId, uint256 amount) external whenNotPaused {
        require(amount > 0, "invalid amount");
        require(
            accessControl.hasRole(accessControl.INVESTOR_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
            "not investor"
        );
        AssetRegistry.AssetRecord memory asset = assetRegistry.getAsset(assetId);
        require(asset.originator != address(0), "unknown asset");
        require(
            asset.status == AssetRegistry.AssetStatus.Tokenized || asset.status == AssetRegistry.AssetStatus.Active,
            "asset not investable"
        );

        uint256 nextTotal = totalInvestedByAsset[assetId] + amount;
        uint256 cap = fundingCapByAsset[assetId];
        if (cap > 0) require(nextTotal <= cap, "funding cap exceeded");

        settlementToken.transferFrom(msg.sender, address(this), amount);
        totalInvestedByAsset[assetId] = nextTotal;
        investedByAssetAndUser[assetId][msg.sender] += amount;
        emit AssetFunded(assetId, msg.sender, amount);
    }

    function withdraw(bytes32 assetId, uint256 amount) external whenNotPaused {
        require(secondaryMarketEnabled[assetId], "secondary market disabled");
        require(amount > 0, "invalid amount");
        uint256 balance = investedByAssetAndUser[assetId][msg.sender];
        require(balance >= amount, "insufficient invested balance");

        investedByAssetAndUser[assetId][msg.sender] = balance - amount;
        totalInvestedByAsset[assetId] -= amount;
        settlementToken.transfer(msg.sender, amount);
        emit AssetWithdrawn(assetId, msg.sender, amount);
    }

    function getInvestorShare(bytes32 assetId, address user) external view returns (uint256) {
        uint256 total = totalInvestedByAsset[assetId];
        if (total == 0) return 0;
        return (investedByAssetAndUser[assetId][user] * 1e18) / total;
    }

    function pause() external onlyAdminOrOperator {
        _pause();
    }

    function unpause() external onlyAdminOrOperator {
        _unpause();
    }
}
