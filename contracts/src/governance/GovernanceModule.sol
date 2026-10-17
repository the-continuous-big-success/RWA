// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/Pausable.sol";
import "../access/RoleAccessControl.sol";

contract GovernanceModule is Pausable {
    enum ProposalStatus {
        Active,
        Executed,
        Rejected
    }

    struct Proposal {
        uint256 id;
        bytes32 parameterKey;
        uint256 proposedValue;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 deadline;
        ProposalStatus status;
        address proposer;
        bytes32 detailsHash;
    }

    RoleAccessControl public immutable accessControl;
    uint256 public proposalCount;
    uint256 public votingDuration = 3 days;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(bytes32 => uint256) public governedParameters;

    event ProposalCreated(uint256 indexed proposalId, address indexed proposer, bytes32 parameterKey, uint256 proposedValue);
    event ProposalVoted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bytes32 indexed parameterKey, uint256 value);
    event ProposalRejected(uint256 indexed proposalId);

    constructor(address accessControlAddress) {
        accessControl = RoleAccessControl(accessControlAddress);
    }

    modifier onlyGovernanceParticipant() {
        require(
            accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.INVESTOR_ROLE(), msg.sender)
                || accessControl.hasRole(accessControl.OPERATOR_ROLE(), msg.sender),
            "not governance participant"
        );
        _;
    }

    function proposeChange(bytes32 parameterKey, uint256 proposedValue, bytes32 detailsHash)
        external
        onlyGovernanceParticipant
        whenNotPaused
        returns (uint256)
    {
        proposalCount += 1;
        proposals[proposalCount] = Proposal({
            id: proposalCount,
            parameterKey: parameterKey,
            proposedValue: proposedValue,
            forVotes: 0,
            againstVotes: 0,
            deadline: block.timestamp + votingDuration,
            status: ProposalStatus.Active,
            proposer: msg.sender,
            detailsHash: detailsHash
        });
        emit ProposalCreated(proposalCount, msg.sender, parameterKey, proposedValue);
        return proposalCount;
    }

    function vote(uint256 proposalId, bool support) external onlyGovernanceParticipant whenNotPaused {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.id != 0, "unknown proposal");
        require(proposal.status == ProposalStatus.Active, "proposal not active");
        require(block.timestamp <= proposal.deadline, "voting closed");
        require(!hasVoted[proposalId][msg.sender], "already voted");

        hasVoted[proposalId][msg.sender] = true;
        uint256 voteWeight = 1;
        if (support) proposal.forVotes += voteWeight;
        else proposal.againstVotes += voteWeight;
        emit ProposalVoted(proposalId, msg.sender, support, voteWeight);
    }

    function executeProposal(uint256 proposalId) external onlyGovernanceParticipant whenNotPaused {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.id != 0, "unknown proposal");
        require(proposal.status == ProposalStatus.Active, "proposal not active");
        require(block.timestamp > proposal.deadline, "voting active");

        if (proposal.forVotes > proposal.againstVotes) {
            proposal.status = ProposalStatus.Executed;
            governedParameters[proposal.parameterKey] = proposal.proposedValue;
            emit ProposalExecuted(proposalId, proposal.parameterKey, proposal.proposedValue);
        } else {
            proposal.status = ProposalStatus.Rejected;
            emit ProposalRejected(proposalId);
        }
    }

    function setVotingDuration(uint256 duration) external {
        require(accessControl.hasRole(accessControl.DEFAULT_ADMIN_ROLE(), msg.sender), "missing admin role");
        require(duration >= 1 hours, "duration too short");
        votingDuration = duration;
    }

    function pause() external {
        require(accessControl.hasRole(accessControl.PAUSER_ROLE(), msg.sender), "missing PAUSER_ROLE");
        _pause();
    }

    function unpause() external {
        require(accessControl.hasRole(accessControl.PAUSER_ROLE(), msg.sender), "missing PAUSER_ROLE");
        _unpause();
    }
}
