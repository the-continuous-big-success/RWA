import { z } from "zod";

export const poolStateSchema = z.enum(["Draft", "Verified", "Tokenized", "Active", "Repaid", "Defaulted"]);
export const roleSchema = z.enum(["issuer", "investor", "underwriter", "compliance", "admin", "operator"]);

export const invoiceAssetSchema = z.object({
  id: z.string().uuid(),
  poolId: z.string().uuid(),
  invoiceNumber: z.string().min(1),
  faceValueCents: z.coerce.number().int().positive(),
  dueDate: z.string().datetime(),
  debtorName: z.string().min(1),
  documentHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  verified: z.boolean()
});

export const assetPoolSchema = z.object({
  id: z.string().uuid(),
  issuerId: z.string().uuid(),
  name: z.string().min(1),
  targetRaiseCents: z.coerce.number().int().positive(),
  tokenSupply: z.coerce.number().int().positive(),
  state: poolStateSchema,
  anchoredMetadataHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/).optional()
});

export const investmentOrderSchema = z.object({
  id: z.string().uuid(),
  investorId: z.string().uuid(),
  poolId: z.string().uuid(),
  amountCents: z.coerce.number().int().positive(),
  status: z.enum(["pending", "accepted", "rejected", "funded"])
});

export const repaymentEventSchema = z.object({
  id: z.string().uuid(),
  poolId: z.string().uuid(),
  amountCents: z.coerce.number().int().positive(),
  currency: z.string().length(3),
  sourceReference: z.string().min(1),
  receivedAt: z.string().datetime()
});

export const governancePhaseSchema = z.enum(["internal", "hybrid", "token_holder"]);

export const stakingActionSchema = z.object({
  userId: z.string().uuid(),
  amountTokens: z.coerce.number().positive()
});

export const feeFlowSchema = z.object({
  periodId: z.string().min(1),
  listingFeesCents: z.coerce.number().int().nonnegative(),
  transactionFeesCents: z.coerce.number().int().nonnegative(),
  serviceFeesCents: z.coerce.number().int().nonnegative(),
  stakerShareBps: z.coerce.number().int().min(0).max(10_000),
  treasuryShareBps: z.coerce.number().int().min(0).max(10_000),
  burnShareBps: z.coerce.number().int().min(0).max(10_000)
}).refine(
  (value) => value.stakerShareBps + value.treasuryShareBps + value.burnShareBps === 10_000,
  { message: "Fee shares must add up to 10000 bps" }
);

export const governanceProposalSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  parameterKey: z.string().min(2),
  proposedValue: z.union([z.string(), z.number(), z.boolean()])
});

export const governanceVoteSchema = z.object({
  voterId: z.string().uuid(),
  support: z.boolean(),
  votingPower: z.coerce.number().positive()
});
