// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../access/RoleAccessControl.sol";

contract UpgradeableProxyFactory {
    RoleAccessControl public immutable accessControl;

    event ProxyDeployed(address indexed proxy, address indexed implementation, bytes initializationData);

    constructor(address accessControlAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
    }

    function deployProxy(address implementation, bytes calldata initializationData) external returns (address proxyAddress) {
        require(
            accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender),
            "missing admin/operator role"
        );
        require(implementation != address(0), "invalid implementation");

        ERC1967Proxy proxy = new ERC1967Proxy(implementation, initializationData);
        proxyAddress = address(proxy);
        emit ProxyDeployed(proxyAddress, implementation, initializationData);
    }
}
