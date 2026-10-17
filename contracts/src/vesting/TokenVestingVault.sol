// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract TokenVestingVault is AccessControl {
    struct Grant {
        uint256 totalAmount;
        uint256 releasedAmount;
        uint64 start;
        uint64 cliffEnd;
        uint64 vestingEnd;
    }

    IERC20 public immutable token;
    bytes32 public constant VESTING_MANAGER_ROLE = keccak256("VESTING_MANAGER_ROLE");
    mapping(address => Grant) public grants;

    event GrantCreated(address indexed beneficiary, uint256 amount, uint64 cliffEnd, uint64 vestingEnd);
    event TokensReleased(address indexed beneficiary, uint256 amount);

    constructor(address admin, address tokenAddress) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(VESTING_MANAGER_ROLE, admin);
        token = IERC20(tokenAddress);
    }

    function createGrant(address beneficiary, uint256 amount, uint64 start, uint64 cliffDuration, uint64 vestingDuration)
        external
        onlyRole(VESTING_MANAGER_ROLE)
    {
        require(grants[beneficiary].totalAmount == 0, "grant exists");
        require(vestingDuration >= cliffDuration, "vesting < cliff");
        grants[beneficiary] = Grant({
            totalAmount: amount,
            releasedAmount: 0,
            start: start,
            cliffEnd: start + cliffDuration,
            vestingEnd: start + vestingDuration
        });
        emit GrantCreated(beneficiary, amount, start + cliffDuration, start + vestingDuration);
    }

    function releasable(address beneficiary) public view returns (uint256) {
        Grant memory grant = grants[beneficiary];
        if (grant.totalAmount == 0 || block.timestamp < grant.cliffEnd) return 0;
        if (block.timestamp >= grant.vestingEnd) return grant.totalAmount - grant.releasedAmount;
        uint256 vested = (grant.totalAmount * (block.timestamp - grant.start)) / (grant.vestingEnd - grant.start);
        return vested - grant.releasedAmount;
    }

    function release(address beneficiary) external {
        uint256 amount = releasable(beneficiary);
        require(amount > 0, "nothing releasable");
        grants[beneficiary].releasedAmount += amount;
        token.transfer(beneficiary, amount);
        emit TokensReleased(beneficiary, amount);
    }
}
