// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract RwaStaking is AccessControl, ReentrancyGuard {
    bytes32 public constant REWARD_MANAGER_ROLE = keccak256("REWARD_MANAGER_ROLE");
    IERC20 public immutable stakingToken;

    uint256 public totalStaked;
    uint256 public rewardPerTokenStored;
    uint256 public rewardBalance;

    mapping(address => uint256) public balances;
    mapping(address => uint256) public userRewardPerTokenPaid;
    mapping(address => uint256) public rewards;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event RewardNotified(uint256 amount);
    event RewardClaimed(address indexed user, uint256 amount);

    constructor(address admin, address token) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(REWARD_MANAGER_ROLE, admin);
        stakingToken = IERC20(token);
    }

    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "amount must be > 0");
        _updateReward(msg.sender);
        balances[msg.sender] += amount;
        totalStaked += amount;
        stakingToken.transferFrom(msg.sender, address(this), amount);
        emit Staked(msg.sender, amount);
    }

    function unstake(uint256 amount) external nonReentrant {
        require(amount > 0 && balances[msg.sender] >= amount, "invalid amount");
        _updateReward(msg.sender);
        balances[msg.sender] -= amount;
        totalStaked -= amount;
        stakingToken.transfer(msg.sender, amount);
        emit Unstaked(msg.sender, amount);
    }

    function notifyReward(uint256 amount) external onlyRole(REWARD_MANAGER_ROLE) {
        require(amount > 0, "amount must be > 0");
        if (totalStaked > 0) rewardPerTokenStored += (amount * 1e18) / totalStaked;
        rewardBalance += amount;
        stakingToken.transferFrom(msg.sender, address(this), amount);
        emit RewardNotified(amount);
    }

    function claimReward() external nonReentrant {
        _updateReward(msg.sender);
        uint256 reward = rewards[msg.sender];
        require(reward > 0, "no reward");
        rewards[msg.sender] = 0;
        rewardBalance -= reward;
        stakingToken.transfer(msg.sender, reward);
        emit RewardClaimed(msg.sender, reward);
    }

    function earned(address account) public view returns (uint256) {
        uint256 paid = userRewardPerTokenPaid[account];
        uint256 delta = rewardPerTokenStored - paid;
        return rewards[account] + ((balances[account] * delta) / 1e18);
    }

    function _updateReward(address account) private {
        rewards[account] = earned(account);
        userRewardPerTokenPaid[account] = rewardPerTokenStored;
    }
}
