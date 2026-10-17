// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./AssetToken.sol";

/// @notice On-chain registry for asset onboarding, tokenization, and lifecycle state.
contract AssetRegistry {
    enum Status {
        None,
        Submitted,
        Verified,
        Assessed,
        Tokenized,
        Active,
        Repaid,
        Defaulted
    }

    struct Asset {
        address originator;
        bytes32 dataHash;
        uint16 creditScore;
        uint256 supply;
        address token;
        Status status;
    }

    address public operator;
    address public distributor;
    uint256 public assetCount;
    mapping(uint256 => Asset) public assets;

    event AssetSubmitted(uint256 indexed id, address indexed originator, bytes32 dataHash);
    event AssetStatus(uint256 indexed id, Status status);
    event AssetAssessed(uint256 indexed id, uint16 creditScore);
    event AssetTokenized(uint256 indexed id, address indexed token, uint256 supply, bytes32 dataHash);

    constructor(address operator_, address distributor_) {
        require(operator_ != address(0), "operator");
        operator = operator_;
        distributor = distributor_;
    }

    modifier onlyOperator() {
        require(msg.sender == operator, "operator");
        _;
    }

    function submit(bytes32 dataHash) external returns (uint256 id) {
        require(dataHash != bytes32(0), "hash");
        id = ++assetCount;
        assets[id] = Asset({
            originator: msg.sender,
            dataHash: dataHash,
            creditScore: 0,
            supply: 0,
            token: address(0),
            status: Status.Submitted
        });
        emit AssetSubmitted(id, msg.sender, dataHash);
        emit AssetStatus(id, Status.Submitted);
    }

    function markVerified(uint256 id) external onlyOperator {
        Asset storage asset = _existing(id);
        require(asset.status == Status.Submitted, "status");
        asset.status = Status.Verified;
        emit AssetStatus(id, Status.Verified);
    }

    function markAssessed(uint256 id, uint16 creditScore) external onlyOperator {
        require(creditScore > 0 && creditScore <= 100, "score");
        Asset storage asset = _existing(id);
        require(asset.status == Status.Verified, "status");
        asset.creditScore = creditScore;
        asset.status = Status.Assessed;
        emit AssetAssessed(id, creditScore);
        emit AssetStatus(id, Status.Assessed);
    }

    function tokenize(
        uint256 id,
        string calldata name_,
        string calldata symbol_,
        uint256 supply,
        address holder
    ) external onlyOperator returns (address token) {
        Asset storage asset = _existing(id);
        require(asset.status == Status.Assessed, "status");
        require(supply > 0 && holder != address(0), "supply");
        token = address(new AssetToken(name_, symbol_, asset.dataHash, address(this)));
        if (distributor != address(0)) AssetToken(token).setDistributor(distributor);
        AssetToken(token).mint(holder, supply);
        asset.token = token;
        asset.supply = supply;
        asset.status = Status.Tokenized;
        emit AssetTokenized(id, token, supply, asset.dataHash);
        emit AssetStatus(id, Status.Tokenized);
    }

    function setStatus(uint256 id, Status status_) external onlyOperator {
        Asset storage asset = _existing(id);
        require(asset.status == Status.Tokenized || asset.status == Status.Active, "status");
        require(
            status_ == Status.Active || status_ == Status.Repaid || status_ == Status.Defaulted,
            "target"
        );
        asset.status = status_;
        emit AssetStatus(id, status_);
    }

    function _existing(uint256 id) internal view returns (Asset storage asset) {
        asset = assets[id];
        require(asset.status != Status.None, "missing");
    }
}
