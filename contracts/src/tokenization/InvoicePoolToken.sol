// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Snapshot.sol";
import "../access/RoleAccessControl.sol";

contract InvoicePoolToken is ERC20Snapshot {
    RoleAccessControl public accessControl;
    mapping(address => bool) public allowlisted;

    constructor(address accessControlAddress, string memory name_, string memory symbol_) ERC20(name_, symbol_) {
        accessControl = RoleAccessControl(accessControlAddress);
    }

    modifier onlyOperator() {
        require(accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender), "missing OPERATOR_ROLE");
        _;
    }

    function setAllowlisted(address account, bool status) external onlyOperator {
        allowlisted[account] = status;
    }

    function mint(address to, uint256 amount) external onlyOperator {
        require(allowlisted[to], "recipient not allowlisted");
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyOperator {
        _burn(from, amount);
    }

    function snapshot() external onlyOperator returns (uint256) {
        return _snapshot();
    }

    function _beforeTokenTransfer(address from, address to, uint256 value) internal override(ERC20Snapshot) {
        if (from != address(0) && to != address(0)) require(allowlisted[from] && allowlisted[to], "transfer restricted");
        super._beforeTokenTransfer(from, to, value);
    }
}
