// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "../access/RoleAccessControl.sol";
import "../assets/AssetRegistry.sol";

contract OracleDataBridge is Pausable {
    struct RepaymentInfo {
        uint256 amount;
        uint256 timestamp;
        bytes32 referenceId;
    }

    RoleAccessControl public immutable accessControl;
    AssetRegistry public immutable assetRegistry;

    mapping(bytes32 => uint256) public riskScoreByAsset;
    mapping(bytes32 => RepaymentInfo) public latestRepaymentByAsset;

    event AssetDataUpdated(bytes32 indexed assetId, AssetRegistry.AssetStatus status, uint256 repaymentAmount, bytes32 referenceId);
    event RiskScoreSubmitted(bytes32 indexed assetId, uint256 score);

    constructor(address accessControlAddress, address assetRegistryAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
        assetRegistry = AssetRegistry(assetRegistryAddress);
    }

    modifier onlyOracle() {
        require(
            accessControl.hasRole(accessControl.ORACLE_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
            "missing ORACLE_ROLE"
        );
        _;
    }

    function updateAssetData(bytes32 assetId, AssetRegistry.AssetStatus status, uint256 repaymentAmount, bytes32 referenceId)
        external
        onlyOracle
        whenNotPaused
    {
        latestRepaymentByAsset[assetId] =
            RepaymentInfo({amount: repaymentAmount, timestamp: block.timestamp, referenceId: referenceId});
        assetRegistry.updateAssetStatus(assetId, status);
        emit AssetDataUpdated(assetId, status, repaymentAmount, referenceId);
    }

    function submitRiskScore(bytes32 assetId, uint256 score) external onlyOracle whenNotPaused {
        require(score <= 10_000, "score out of bounds");
        riskScoreByAsset[assetId] = score;
        emit RiskScoreSubmitted(assetId, score);
    }

    function pause() external onlyOracle {
        _pause();
    }

    function unpause() external onlyOracle {
        _unpause();
    }
}
