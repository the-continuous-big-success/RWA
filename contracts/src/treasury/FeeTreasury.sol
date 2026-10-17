// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract FeeTreasury is AccessControl {
    bytes32 public constant FEE_OPERATOR_ROLE = keccak256("FEE_OPERATOR_ROLE");
    IERC20 public immutable token;
    address public stakingRewards;
    address public treasury;
    address public burnSink;

    event FeesDistributed(uint256 grossAmount, uint256 stakerAmount, uint256 treasuryAmount, uint256 burnAmount);

    constructor(
        address admin,
        address tokenAddress,
        address stakingAddress,
        address treasuryAddress,
        address burnAddress
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(FEE_OPERATOR_ROLE, admin);
        token = IERC20(tokenAddress);
        stakingRewards = stakingAddress;
        treasury = treasuryAddress;
        burnSink = burnAddress;
    }

    function distribute(uint256 grossAmount, uint16 stakerBps, uint16 treasuryBps, uint16 burnBps)
        external
        onlyRole(FEE_OPERATOR_ROLE)
    {
        require(stakerBps + treasuryBps + burnBps == 10_000, "invalid bps");
        uint256 stakerAmount = (grossAmount * stakerBps) / 10_000;
        uint256 treasuryAmount = (grossAmount * treasuryBps) / 10_000;
        uint256 burnAmount = grossAmount - stakerAmount - treasuryAmount;
        token.transferFrom(msg.sender, stakingRewards, stakerAmount);
        token.transferFrom(msg.sender, treasury, treasuryAmount);
        token.transferFrom(msg.sender, burnSink, burnAmount);
        emit FeesDistributed(grossAmount, stakerAmount, treasuryAmount, burnAmount);
    }
}
