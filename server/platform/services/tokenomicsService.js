import { randomUUID } from "node:crypto";
import { memoryStore } from "../store/memoryStore.js";

const TOKEN_DECIMALS = 18;
const TOTAL_SUPPLY = 1_000_000_000;

const ALLOCATION = {
  ecosystemRewards: 0.4,
  teamFounders: 0.2,
  investors: 0.15,
  treasury: 0.15,
  advisorsPartners: 0.1
};

const VESTING = {
  teamFounders: { cliffMonths: 12, linearMonths: 36 },
  investors: { cliffMonths: 12, linearMonths: 24 },
  advisorsPartners: { cliffMonths: 6, linearMonths: 24 }
};

export function getTokenomicsOverview() {
  return {
    token: {
      symbol: "RWAU",
      decimals: TOKEN_DECIMALS,
      totalSupply: TOTAL_SUPPLY,
      capped: true
    },
    allocation: Object.entries(ALLOCATION).map(([category, share]) => ({
      category,
      percentage: share * 100,
      tokens: TOTAL_SUPPLY * share
    })),
    vesting: VESTING,
    governancePhase: memoryStore.governancePhase,
    stakingRewardPoolCents: memoryStore.stakingRewardPoolCents
  };
}

export function stakeTokens({ userId, amountTokens }) {
  const current = memoryStore.stakingPositions.get(userId) ?? { stakedTokens: 0, rewardDebtCents: 0 };
  const updated = { ...current, stakedTokens: current.stakedTokens + amountTokens };
  memoryStore.stakingPositions.set(userId, updated);
  return updated;
}

export function unstakeTokens({ userId, amountTokens }) {
  const current = memoryStore.stakingPositions.get(userId);
  if (!current || current.stakedTokens < amountTokens) throw new Error("Insufficient staked balance");
  const updated = { ...current, stakedTokens: current.stakedTokens - amountTokens };
  memoryStore.stakingPositions.set(userId, updated);
  return updated;
}

export function distributeFees(input) {
  const gross = input.listingFeesCents + input.transactionFeesCents + input.serviceFeesCents;
  const stakingPortion = Math.floor((gross * input.stakerShareBps) / 10_000);
  const treasuryPortion = Math.floor((gross * input.treasuryShareBps) / 10_000);
  const burnPortion = gross - stakingPortion - treasuryPortion;
  memoryStore.stakingRewardPoolCents += stakingPortion;
  const distribution = {
    id: randomUUID(),
    ...input,
    grossFeesCents: gross,
    stakingPortion,
    treasuryPortion,
    burnPortion,
    createdAt: new Date().toISOString()
  };
  memoryStore.feeDistributions.push(distribution);
  return distribution;
}

export function createGovernanceProposal(payload, actorId) {
  const proposal = {
    id: randomUUID(),
    ...payload,
    phaseAtCreation: memoryStore.governancePhase,
    createdBy: actorId,
    votesFor: 0,
    votesAgainst: 0,
    status: "active",
    createdAt: new Date().toISOString()
  };
  memoryStore.governanceProposals.set(proposal.id, proposal);
  return proposal;
}

export function voteGovernanceProposal(proposalId, vote) {
  const proposal = memoryStore.governanceProposals.get(proposalId);
  if (!proposal) throw new Error("Proposal not found");
  if (proposal.status !== "active") throw new Error("Proposal is not active");
  if (vote.support) proposal.votesFor += vote.votingPower;
  else proposal.votesAgainst += vote.votingPower;
  proposal.status = proposal.votesFor >= 1_000_000 ? "approved" : proposal.status;
  proposal.status = proposal.votesAgainst >= 1_000_000 ? "rejected" : proposal.status;
  memoryStore.governanceProposals.set(proposal.id, proposal);
  return proposal;
}

export function updateGovernancePhase(phase) {
  memoryStore.governancePhase = phase;
  return { governancePhase: memoryStore.governancePhase };
}
