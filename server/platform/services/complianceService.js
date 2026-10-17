import { randomUUID } from "node:crypto";

export function runKycKybSanctionsCheck(counterpartyId) {
  const status = counterpartyId.endsWith("f") ? "manual_review" : "approved";
  return { caseId: randomUUID(), status, providerReference: `mock-provider-${counterpartyId.slice(0, 6)}` };
}

export function assertInvestorIsAllowed(allowed) {
  if (!allowed) throw new Error("Investor is not allowlisted");
}
