// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IAssetRegistry {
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

    function registerAsset(bytes32 assetId, bytes32 metadataHash, address originator) external;
    function verifyAsset(bytes32 assetId) external;
    function updateAssetStatus(bytes32 assetId, AssetStatus newStatus) external;
    function getAsset(bytes32 assetId) external view returns (AssetRecord memory);
}
