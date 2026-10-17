// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

contract RwaUtilityToken is ERC20, ERC20Burnable, AccessControl {
    uint256 public constant CAP = 1_000_000_000 * 10 ** 18;
    bytes32 public constant TREASURY_ROLE = keccak256("TREASURY_ROLE");

    constructor(address treasury) ERC20("RWA Utility Token", "RWAU") {
        _grantRole(DEFAULT_ADMIN_ROLE, treasury);
        _grantRole(TREASURY_ROLE, treasury);
        _mint(treasury, CAP);
    }

    function mint(address to, uint256 amount) external onlyRole(TREASURY_ROLE) {
        require(totalSupply() + amount <= CAP, "cap exceeded");
        _mint(to, amount);
    }
}
