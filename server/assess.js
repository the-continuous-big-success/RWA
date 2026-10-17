const PROFILES = {
  loan: { base: 62, yield: 0.09 },
  loans: { base: 62, yield: 0.09 },
  invoice: { base: 70, yield: 0.07 },
  invoices: { base: 70, yield: 0.07 },
  receivable: { base: 68, yield: 0.075 },
  receivables: { base: 68, yield: 0.075 },
  "private credit": { base: 58, yield: 0.11 },
};

const UNIQUE = new Set(["real estate", "infrastructure", "private equity", "commodities"]);

export function assessAsset(asset) {
  const category = String(asset.category || "").trim().toLowerCase();
  const profile = PROFILES[category] || { base: 55, yield: 0.08 };
  const flags = [];
  let score = profile.base;

  if (!String(asset.documents || "").trim()) {
    score -= 12;
    flags.push("Supporting documents were not linked.");
  }
  if (!String(asset.country || "").trim()) {
    score -= 6;
    flags.push("Jurisdiction was not provided.");
  }
  const value = Number(String(asset.value || "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(value) || value <= 0) {
    score -= 8;
    flags.push("Asset value could not be read.");
  } else if (value >= 50_000_000) {
    score -= 4;
    flags.push("Large portfolio requires additional review.");
  } else {
    score += 4;
  }
  if (String(asset.registration || "").trim()) score += 3;

  score = Math.max(1, Math.min(99, Math.round(score)));
  return {
    model: "rwa-assess-v1",
    creditScore: score,
    defaultProbability: Number(((100 - score) / 140).toFixed(4)),
    anomaly: score < 45,
    estimatedYield: profile.yield,
    standard: UNIQUE.has(category) ? "ERC-721" : "ERC-20",
    flags,
  };
}
