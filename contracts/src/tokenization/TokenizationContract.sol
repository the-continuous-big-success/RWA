// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import "../access/RoleAccessControl.sol";
import "../assets/AssetRegistry.sol";

contract TokenizationContract is ERC1155Supply, Pausable {
    RoleAccessControl public immutable accessControl;
    AssetRegistry public immutable assetRegistry;
    mapping(uint256 => bool) public tokenizedAsset;

    event AssetTokensMinted(bytes32 indexed assetId, uint256 indexed tokenId, uint256 totalSupply, address recipient);
    event AssetTokensBurned(bytes32 indexed assetId, uint256 indexed tokenId, uint256 amount, address from);
    event AssetTokensTransferred(bytes32 indexed assetId, uint256 indexed tokenId, address from, address to, uint256 amount);

    constructor(address accessControlAddress, address assetRegistryAddress, string memory metadataUri)
        ERC1155(metadataUri)
    {
        accessControl = RoleAccessControl(accessControlAddress);
        assetRegistry = AssetRegistry(assetRegistryAddress);
    }

    modifier onlyAdminOrOperator() {
        require(
            accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender),
            "missing admin/operator role"
        );
        _;
    }

    modifier onlyPauser() {
        require(
            accessControl.hasRole(accessControl.PAUSER_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender),
            "missing PAUSER_ROLE"
        );
        _;
    }

    function mintAssetTokens(bytes32 assetId, uint256 totalSupply) external onlyAdminOrOperator whenNotPaused {
        require(totalSupply > 0, "invalid totalSupply");
        uint256 tokenId = uint256(assetId);
        require(!tokenizedAsset[tokenId], "already tokenized");

        AssetRegistry.AssetRecord memory asset = assetRegistry.getAsset(assetId);
        require(asset.originator != address(0), "unknown asset");

        _mint(asset.originator, tokenId, totalSupply, "");
        tokenizedAsset[tokenId] = true;
        assetRegistry.updateAssetStatus(assetId, AssetRegistry.AssetStatus.Tokenized);
        emit AssetTokensMinted(assetId, tokenId, totalSupply, asset.originator);
    }

    function burnAssetTokens(bytes32 assetId, uint256 amount) external onlyAdminOrOperator whenNotPaused {
        uint256 tokenId = uint256(assetId);
        require(tokenizedAsset[tokenId], "asset not tokenized");
        _burn(msg.sender, tokenId, amount);
        emit AssetTokensBurned(assetId, tokenId, amount, msg.sender);
    }

    function transferTokens(bytes32 assetId, address from, address to, uint256 amount)
        external
        onlyAdminOrOperator
        whenNotPaused
    {
        uint256 tokenId = uint256(assetId);
        safeTransferFrom(from, to, tokenId, amount, "");
        emit AssetTokensTransferred(assetId, tokenId, from, to, amount);
    }

    function pause() external onlyPauser {
        _pause();
    }

    function unpause() external onlyPauser {
        _unpause();
    }
}
