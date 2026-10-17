// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20Pay {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

interface IAssetSupply {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
}

/// @notice Pull-based interest and principal distribution for tokenized assets.
contract PaymentDistributor {
    uint256 private constant MAGNITUDE = 1e18;
    address public operator;
    mapping(address => address) public paymentTokenOf;
    mapping(address => uint256) public accumulatedPerShare;
    mapping(address => mapping(address => uint256)) public debt;
    mapping(address => mapping(address => uint256)) public claimableOf;

    event Distributed(address indexed assetToken, address indexed paymentToken, uint256 amount, uint256 perShare);
    event Claimed(address indexed assetToken, address indexed holder, uint256 amount);

    constructor(address operator_) {
        require(operator_ != address(0), "operator");
        operator = operator_;
    }

    modifier onlyOperator() {
        require(msg.sender == operator, "operator");
        _;
    }

    function distribute(address assetToken, address paymentToken, uint256 amount) external onlyOperator {
        require(amount > 0, "amount");
        uint256 supply = IAssetSupply(assetToken).totalSupply();
        require(supply > 0, "supply");
        address current = paymentTokenOf[assetToken];
        require(current == address(0) || current == paymentToken, "payment token");
        paymentTokenOf[assetToken] = paymentToken;
        require(IERC20Pay(paymentToken).transferFrom(msg.sender, address(this), amount), "transfer");
        uint256 perShare = (amount * MAGNITUDE) / supply;
        require(perShare > 0, "per share");
        accumulatedPerShare[assetToken] += perShare;
        emit Distributed(assetToken, paymentToken, amount, perShare);
    }

    /// @dev Called by the asset token before a balance change so rewards follow the prior holder.
    function sync(address asset, address account, uint256 balanceBefore, uint256 balanceAfter) external {
        require(msg.sender == asset, "asset");
        _sync(asset, account, balanceBefore, balanceAfter);
    }

    function claim(address assetToken) external returns (uint256 amount) {
        uint256 balance = IAssetSupply(assetToken).balanceOf(msg.sender);
        _sync(assetToken, msg.sender, balance, balance);
        amount = claimableOf[assetToken][msg.sender];
        require(amount > 0, "nothing");
        claimableOf[assetToken][msg.sender] = 0;
        require(IERC20Pay(paymentTokenOf[assetToken]).transfer(msg.sender, amount), "pay");
        emit Claimed(assetToken, msg.sender, amount);
    }

    function _sync(address asset, address account, uint256 balanceBefore, uint256 balanceAfter) internal {
        if (account == address(0)) return;
        uint256 accumulated = accumulatedPerShare[asset];
        uint256 pending = (balanceBefore * accumulated) / MAGNITUDE;
        uint256 settled = debt[asset][account];
        if (pending > settled) claimableOf[asset][account] += pending - settled;
        debt[asset][account] = (balanceAfter * accumulated) / MAGNITUDE;
    }
}
