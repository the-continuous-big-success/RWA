// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "../access/RoleAccessControl.sol";

contract AssetRegistry {
    enum AssetStatus {
        Draft,
        Verified,
        Tokenized,
        Active,
        Repaid,
        Defaulted
    }

    struct AssetRecord {
        bytes32 metadataHash;
        AssetStatus status;
        address originator;
        bool verified;
    }

    mapping(bytes32 => AssetRecord) private assets;
    RoleAccessControl public accessControl;

    event AssetRegistered(bytes32 indexed assetId, address indexed originator, bytes32 metadataHash);
    event AssetVerified(bytes32 indexed assetId, address indexed validator);
    event AssetStatusUpdated(bytes32 indexed assetId, AssetStatus fromStatus, AssetStatus toStatus);

    constructor(address accessControlAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
    }

    modifier onlyAdminOrOperator() {
        require(
            accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender),
            "missing admin/operator role"
        );
        _;
    }

    modifier onlyValidator() {
        require(accessControl.hasRole(accessControl.VALIDATOR_ROLE(), msg.sender), "missing VALIDATOR_ROLE");
        _;
    }

    function registerAsset(bytes32 assetId, bytes32 metadataHash, address originator) public onlyAdminOrOperator {
        require(assetId != bytes32(0), "invalid assetId");
        require(originator != address(0), "invalid originator");
        require(assets[assetId].originator == address(0), "asset already exists");
        assets[assetId] = AssetRecord({
            metadataHash: metadataHash,
            status: AssetStatus.Draft,
            originator: originator,
            verified: false
        });
        emit AssetRegistered(assetId, originator, metadataHash);
    }

    function verifyAsset(bytes32 assetId) external onlyValidator {
        AssetRecord storage asset = assets[assetId];
        require(asset.originator != address(0), "unknown asset");
        require(!asset.verified, "already verified");
        asset.verified = true;
        _transitionStatus(assetId, asset, AssetStatus.Verified);
        emit AssetVerified(assetId, msg.sender);
    }

    function updateAssetStatus(bytes32 assetId, AssetStatus newStatus) public onlyAdminOrOperator {
        AssetRecord storage asset = assets[assetId];
        require(asset.originator != address(0), "unknown asset");
        _transitionStatus(assetId, asset, newStatus);
    }

    function getAsset(bytes32 assetId) external view returns (AssetRecord memory) {
        return assets[assetId];
    }

    function registerPool(bytes32 poolId, address issuer, bytes32 metadataHash) external {
        registerAsset(poolId, metadataHash, issuer);
    }

    function transitionPoolState(bytes32 poolId, AssetStatus newState) external {
        updateAssetStatus(poolId, newState);
    }

    function pools(bytes32 poolId) external view returns (bytes32 metadataHash, AssetStatus state, address issuer) {
        AssetRecord memory asset = assets[poolId];
        return (asset.metadataHash, asset.status, asset.originator);
    }

    function _transitionStatus(bytes32 assetId, AssetRecord storage asset, AssetStatus toStatus) internal {
        _assertTransition(asset.status, toStatus);
        AssetStatus prior = asset.status;
        asset.status = toStatus;
        emit AssetStatusUpdated(assetId, prior, toStatus);
    }

    function _assertTransition(AssetStatus fromState, AssetStatus toState) private view {
        if (fromState == AssetStatus.Draft) {
            require(toState == AssetStatus.Verified || toState == AssetStatus.Defaulted, "invalid transition");
        } else if (fromState == AssetStatus.Verified) {
            require(toState == AssetStatus.Tokenized || toState == AssetStatus.Defaulted, "invalid transition");
        } else if (fromState == AssetStatus.Tokenized) {
            require(toState == AssetStatus.Active || toState == AssetStatus.Defaulted, "invalid transition");
        } else if (fromState == AssetStatus.Active) {
            require(toState == AssetStatus.Repaid || toState == AssetStatus.Defaulted, "invalid transition");
        } else {
            revert("terminal state");
        }

        if (toState == AssetStatus.Verified) {
            require(
                accessControl.hasRole(accessControl.VALIDATOR_ROLE(), msg.sender)
                    || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender)
                    || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
                "missing verifier role"
            );
        }
    }
}
