// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IBalanceHook {
    function sync(address asset, address account, uint256 balanceBefore, uint256 balanceAfter) external;
}

/// @notice Fractional (ERC-20) or unique-supply representation of one real-world asset.
contract AssetToken {
    string public name;
    string public symbol;
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    address public immutable registry;
    bytes32 public immutable assetHash;
    address public distributor;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event DistributorSet(address indexed distributor);

    constructor(string memory name_, string memory symbol_, bytes32 assetHash_, address registry_) {
        require(registry_ != address(0), "registry");
        require(assetHash_ != bytes32(0), "hash");
        name = name_;
        symbol = symbol_;
        assetHash = assetHash_;
        registry = registry_;
    }

    function setDistributor(address distributor_) external {
        require(msg.sender == registry, "registry");
        distributor = distributor_;
        emit DistributorSet(distributor_);
    }

    function mint(address to, uint256 amount) external {
        require(msg.sender == registry, "registry");
        _move(address(0), to, amount);
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _move(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            require(allowed >= amount, "allowance");
            allowance[from][msg.sender] = allowed - amount;
        }
        _move(from, to, amount);
        return true;
    }

    function _move(address from, address to, uint256 amount) internal {
        require(to != address(0) || from != address(0), "zero");
        if (distributor != address(0)) {
            if (from != address(0)) IBalanceHook(distributor).sync(address(this), from, balanceOf[from], balanceOf[from] - amount);
            if (to != address(0)) IBalanceHook(distributor).sync(address(this), to, balanceOf[to], balanceOf[to] + amount);
        }
        if (from == address(0)) {
            totalSupply += amount;
        } else {
            require(balanceOf[from] >= amount, "balance");
            balanceOf[from] -= amount;
        }
        if (to == address(0)) {
            totalSupply -= amount;
        } else {
            balanceOf[to] += amount;
        }
        emit Transfer(from, to, amount);
    }
}
