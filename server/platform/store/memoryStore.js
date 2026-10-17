export const memoryStore = {
  pools: new Map(),
  invoices: new Map(),
  orders: new Map(),
  repayments: new Map(),
  risk: new Map(),
  allowlist: new Map(),
  auditEvents: [],
  stakingPositions: new Map(),
  stakingRewardPoolCents: 0,
  governancePhase: "internal",
  governanceProposals: new Map(),
  feeDistributions: []
};
