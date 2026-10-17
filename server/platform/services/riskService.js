import { randomUUID } from "node:crypto";

export function buildRiskSnapshot(poolId, invoiceCount, totalExposureCents) {
  const concentrationFactor = Math.min(1, totalExposureCents / 1_000_000_000);
  const sparseDataFactor = invoiceCount < 3 ? 0.2 : 0.05;
  const probabilityDefault = Math.min(0.9, 0.08 + concentrationFactor * 0.5 + sparseDataFactor);
  return {
    id: randomUUID(),
    poolId,
    modelVersion: "credit-fraud-v1",
    probabilityDefault,
    anomalyScore: Math.min(0.95, 0.12 + (invoiceCount === 0 ? 0.5 : 0.1)),
    expectedYieldBps: Math.round(500 + probabilityDefault * 1000),
    topDrivers: ["debtor concentration", "invoice tenor", "settlement delay", "dispute frequency"],
    decidedByHuman: false,
    createdAt: new Date().toISOString()
  };
}
