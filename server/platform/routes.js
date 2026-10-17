import express from "express";
import { randomUUID } from "node:crypto";
import { assertTransitionPoolState } from "./shared/lifecycle.js";
import {
  assetPoolSchema,
  feeFlowSchema,
  governancePhaseSchema,
  governanceProposalSchema,
  governanceVoteSchema,
  investmentOrderSchema,
  invoiceAssetSchema,
  repaymentEventSchema,
  stakingActionSchema
} from "./shared/domain.js";
import { authenticate, authorize } from "./middleware/auth.js";
import { assertInvestorIsAllowed, runKycKybSanctionsCheck } from "./services/complianceService.js";
import { emitAuditEvent } from "./services/auditService.js";
import { buildRiskSnapshot } from "./services/riskService.js";
import {
  createGovernanceProposal,
  distributeFees,
  getTokenomicsOverview,
  stakeTokens,
  unstakeTokens,
  updateGovernancePhase,
  voteGovernanceProposal
} from "./services/tokenomicsService.js";
import { memoryStore } from "./store/memoryStore.js";

export const appRouter = express.Router();

appRouter.post("/assets/pools", authenticate, authorize("issuer", "admin"), (req, res) => {
  const payload = assetPoolSchema.parse({ ...req.body, id: req.body.id ?? randomUUID() });
  memoryStore.pools.set(payload.id, payload);
  emitAuditEvent({ actorId: req.user.sub, eventType: "pool.created", subjectId: payload.id, metadata: { state: payload.state } });
  res.status(201).json(payload);
});

appRouter.post("/assets/invoices", authenticate, authorize("issuer", "underwriter", "admin"), (req, res) => {
  const payload = invoiceAssetSchema.parse({ ...req.body, id: req.body.id ?? randomUUID() });
  memoryStore.invoices.set(payload.id, payload);
  emitAuditEvent({ actorId: req.user.sub, eventType: "invoice.uploaded", subjectId: payload.id, metadata: { poolId: payload.poolId } });
  res.status(201).json(payload);
});

appRouter.post("/assets/pools/:id/verify", authenticate, authorize("underwriter", "compliance", "admin"), (req, res) => {
  const pool = memoryStore.pools.get(req.params.id);
  if (!pool) return res.status(404).json({ error: "Pool not found" });
  assertTransitionPoolState(pool.state, "Verified");
  pool.state = "Verified";
  const invoices = [...memoryStore.invoices.values()].filter((x) => x.poolId === pool.id);
  const snapshot = buildRiskSnapshot(pool.id, invoices.length, invoices.reduce((a, x) => a + x.faceValueCents, 0));
  memoryStore.risk.set(pool.id, snapshot);
  res.json({ pool, riskSnapshot: snapshot });
});

appRouter.post("/compliance/check/:counterpartyId", authenticate, authorize("compliance", "admin"), (req, res) => {
  res.json(runKycKybSanctionsCheck(req.params.counterpartyId));
});

appRouter.post("/compliance/allowlist/:investorId", authenticate, authorize("compliance", "admin"), (req, res) => {
  memoryStore.allowlist.set(req.params.investorId, true);
  res.json({ investorId: req.params.investorId, allowed: true });
});

appRouter.post("/investments/orders", authenticate, authorize("investor", "admin"), (req, res) => {
  const payload = investmentOrderSchema.parse({ ...req.body, id: req.body.id ?? randomUUID() });
  assertInvestorIsAllowed(memoryStore.allowlist.get(payload.investorId) === true);
  memoryStore.orders.set(payload.id, payload);
  res.status(201).json(payload);
});

appRouter.post("/repayments/intake", authenticate, authorize("admin", "operator"), (req, res) => {
  const payload = repaymentEventSchema.parse({ ...req.body, id: req.body.id ?? randomUUID() });
  memoryStore.repayments.set(payload.id, payload);
  res.status(201).json(payload);
});

appRouter.post("/settlements/:poolId/distribute", authenticate, authorize("admin"), (req, res) => {
  const grossCollectedCents = [...memoryStore.repayments.values()].filter((x) => x.poolId === req.params.poolId).reduce((a, x) => a + x.amountCents, 0);
  res.json({ poolId: req.params.poolId, grossCollectedCents, distributed: true });
});

appRouter.get("/risk/pools/:id/snapshot", authenticate, authorize("underwriter", "investor", "admin"), (req, res) => {
  const snapshot = memoryStore.risk.get(req.params.id);
  if (!snapshot) return res.status(404).json({ error: "No risk snapshot" });
  res.json(snapshot);
});

appRouter.get("/tokenomics/overview", authenticate, authorize("admin", "investor", "operator"), (_req, res) => {
  res.json(getTokenomicsOverview());
});

appRouter.post("/tokenomics/staking/stake", authenticate, authorize("investor", "admin"), (req, res) => {
  const payload = stakingActionSchema.parse(req.body);
  const position = stakeTokens(payload);
  emitAuditEvent({ actorId: req.user.sub, eventType: "token.staked", subjectId: payload.userId, metadata: payload });
  res.json(position);
});

appRouter.post("/tokenomics/staking/unstake", authenticate, authorize("investor", "admin"), (req, res) => {
  const payload = stakingActionSchema.parse(req.body);
  const position = unstakeTokens(payload);
  emitAuditEvent({ actorId: req.user.sub, eventType: "token.unstaked", subjectId: payload.userId, metadata: payload });
  res.json(position);
});

appRouter.post("/tokenomics/fees/distribute", authenticate, authorize("admin", "operator"), (req, res) => {
  const payload = feeFlowSchema.parse(req.body);
  const distribution = distributeFees(payload);
  emitAuditEvent({
    actorId: req.user.sub,
    eventType: "fees.distributed",
    subjectId: distribution.id,
    metadata: { grossFeesCents: distribution.grossFeesCents }
  });
  res.json(distribution);
});

appRouter.patch("/tokenomics/governance/phase", authenticate, authorize("admin"), (req, res) => {
  const phase = governancePhaseSchema.parse(req.body.phase);
  const result = updateGovernancePhase(phase);
  emitAuditEvent({ actorId: req.user.sub, eventType: "governance.phase_updated", subjectId: "governance", metadata: result });
  res.json(result);
});

appRouter.post("/tokenomics/governance/proposals", authenticate, authorize("admin", "operator"), (req, res) => {
  const payload = governanceProposalSchema.parse(req.body);
  const proposal = createGovernanceProposal(payload, req.user.sub);
  emitAuditEvent({ actorId: req.user.sub, eventType: "governance.proposal_created", subjectId: proposal.id, metadata: payload });
  res.status(201).json(proposal);
});

appRouter.post("/tokenomics/governance/proposals/:proposalId/votes", authenticate, authorize("admin", "investor", "operator"), (req, res) => {
  const payload = governanceVoteSchema.parse(req.body);
  const proposal = voteGovernanceProposal(req.params.proposalId, payload);
  emitAuditEvent({
    actorId: req.user.sub,
    eventType: "governance.vote_cast",
    subjectId: req.params.proposalId,
    metadata: { support: payload.support, votingPower: payload.votingPower }
  });
  res.json(proposal);
});
