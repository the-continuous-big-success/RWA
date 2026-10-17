// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "../access/RoleAccessControl.sol";
import "../tokenization/InvoicePoolToken.sol";

contract SettlementWaterfall {
    IERC20 public immutable settlementToken;
    InvoicePoolToken public immutable poolToken;
    RoleAccessControl public accessControl;
    uint256 public lastEpoch;

    struct EpochDistribution {
        uint256 epoch;
        uint256 totalAmount;
        uint256 feeAmount;
    }

    mapping(uint256 => EpochDistribution) public distributions;
    mapping(uint256 => mapping(address => bool)) public claimed;
    event EpochFunded(uint256 indexed epoch, uint256 totalAmount, uint256 feeAmount);
    event Claimed(uint256 indexed epoch, address indexed investor, uint256 payoutAmount);

    constructor(address accessControlAddress, address settlementTokenAddress, address poolTokenAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
        settlementToken = IERC20(settlementTokenAddress);
        poolToken = InvoicePoolToken(poolTokenAddress);
    }

    modifier onlySettler() {
        require(accessControl.hasRole(accessControl.SETTLER_ROLE(), msg.sender), "missing SETTLER_ROLE");
        _;
    }

    function fundEpoch(uint256 amount, uint256 feeAmount) external onlySettler {
        require(amount > feeAmount, "amount must exceed fee");
        settlementToken.transferFrom(msg.sender, address(this), amount);
        lastEpoch += 1;
        distributions[lastEpoch] = EpochDistribution({epoch: lastEpoch, totalAmount: amount, feeAmount: feeAmount});
        emit EpochFunded(lastEpoch, amount, feeAmount);
    }

    function claim(uint256 epoch) external {
        EpochDistribution memory dist = distributions[epoch];
        require(dist.epoch != 0, "unknown epoch");
        require(!claimed[epoch][msg.sender], "already claimed");
        uint256 totalSupply = poolToken.totalSupplyAt(epoch);
        require(totalSupply > 0, "zero supply");
        uint256 payout = ((dist.totalAmount - dist.feeAmount) * poolToken.balanceOfAt(msg.sender, epoch)) / totalSupply;
        claimed[epoch][msg.sender] = true;
        settlementToken.transfer(msg.sender, payout);
        emit Claimed(epoch, msg.sender, payout);
    }
}
