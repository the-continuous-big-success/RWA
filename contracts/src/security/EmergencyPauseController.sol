// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "../access/RoleAccessControl.sol";

contract EmergencyPauseController is Pausable {
    RoleAccessControl public immutable accessControl;

    event EmergencyPauseTriggered(address indexed account, string reason);
    event EmergencyPauseLifted(address indexed account);

    constructor(address accessControlAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
    }

    modifier onlyPauser() {
        require(
            accessControl.hasRole(accessControl.PAUSER_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
            "missing PAUSER_ROLE"
        );
        _;
    }

    function triggerEmergencyPause(string calldata reason) external onlyPauser {
        _pause();
        emit EmergencyPauseTriggered(msg.sender, reason);
    }

    function liftEmergencyPause() external onlyPauser {
        _unpause();
        emit EmergencyPauseLifted(msg.sender);
    }
}
