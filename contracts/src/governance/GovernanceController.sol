// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract GovernanceController is AccessControl {
    enum GovernancePhase {
        Internal,
        Hybrid,
        TokenHolder
    }

    bytes32 public constant PARAMETER_ADMIN_ROLE = keccak256("PARAMETER_ADMIN_ROLE");
    GovernancePhase public phase;
    mapping(bytes32 => uint256) public parameters;

    event GovernancePhaseUpdated(GovernancePhase phase);
    event ParameterUpdated(bytes32 indexed key, uint256 value);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(PARAMETER_ADMIN_ROLE, admin);
        phase = GovernancePhase.Internal;
    }

    function setPhase(GovernancePhase newPhase) external onlyRole(DEFAULT_ADMIN_ROLE) {
        phase = newPhase;
        emit GovernancePhaseUpdated(newPhase);
    }

    function setParameter(bytes32 key, uint256 value) external onlyRole(PARAMETER_ADMIN_ROLE) {
        parameters[key] = value;
        emit ParameterUpdated(key, value);
    }
}
