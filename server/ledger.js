import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { assessAsset } from "./assess.js";

const file = path.resolve("data/assets.json");
const STATUSES = ["Submitted", "Verified", "Assessed", "Tokenized", "Active", "Repaid", "Defaulted"];

function readAll() {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeAll(assets) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(assets, null, 2));
}

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function anchor(record) {
  return `0x${createHash("sha256").update(JSON.stringify(record)).digest("hex")}`;
}

function supplyUnits(value) {
  const amount = Number(String(value || "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) return "0";
  return BigInt(Math.round(amount)).toString();
}

function symbolFor(category, sequence) {
  const stem = String(category || "RWA").replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "RWA";
  return `${stem}${String(sequence).padStart(3, "0")}`;
}

export function listAssets() {
  return readAll().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getAsset(id) {
  const asset = readAll().find((item) => item.id === id);
  if (!asset) fail("Asset not found.", 404);
  return asset;
}

export function createAsset(body = {}) {
  const originator = String(body.name || body.contact || "").trim();
  const email = String(body.email || "").trim();
  const company = String(body.company || "").trim();
  const category = String(body.category || "").trim();
  const description = String(body.description || body.objectives || "").trim();

  if (!originator || !email || !company || !description) {
    fail("Originator, email, company, and a description are required.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid email address.");

  const assets = readAll();
  const draft = {
    originator,
    email,
    company,
    website: String(body.website || "").trim(),
    country: String(body.country || "").trim(),
    organization: String(body.organization || "").trim(),
    registration: String(body.registration || "").trim(),
    category,
    value: String(body.value || body.portfolio || "").trim(),
    description,
    documents: String(body.documents || "").trim(),
  };
  const asset = {
    id: `ast_${randomBytes(4).toString("hex")}`,
    ...draft,
    dataHash: anchor(draft),
    status: "Submitted",
    assessment: null,
    token: null,
    payments: [],
    chain: {
      registry: process.env.REGISTRY_ADDRESS || null,
      method: "submit",
      args: null,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  asset.chain.args = { dataHash: asset.dataHash };

  if (asset.documents && asset.country) asset.status = "Verified";
  asset.assessment = assessAsset(asset);
  if (asset.status === "Verified") asset.status = "Assessed";

  assets.push(asset);
  writeAll(assets);
  return asset;
}

export function verifyAsset(id) {
  const assets = readAll();
  const asset = assets.find((item) => item.id === id);
  if (!asset) fail("Asset not found.", 404);
  if (asset.status !== "Submitted") fail("Only a submitted asset can be verified.");
  if (!asset.documents || !asset.country) fail("Documents and jurisdiction are required before verification.");
  asset.status = "Verified";
  asset.updatedAt = new Date().toISOString();
  writeAll(assets);
  return asset;
}

export function assessStored(id) {
  const assets = readAll();
  const asset = assets.find((item) => item.id === id);
  if (!asset) fail("Asset not found.", 404);
  if (asset.status !== "Verified" && asset.status !== "Assessed") {
    fail("The asset must be verified before assessment.");
  }
  asset.assessment = assessAsset(asset);
  asset.status = "Assessed";
  asset.updatedAt = new Date().toISOString();
  writeAll(assets);
  return asset;
}

export function tokenizeAsset(id) {
  const assets = readAll();
  const asset = assets.find((item) => item.id === id);
  if (!asset) fail("Asset not found.", 404);
  if (asset.status !== "Assessed") fail("The asset must be assessed before tokenization.");
  if (!asset.assessment || asset.assessment.creditScore < 50) {
    fail("Credit score is below the tokenization threshold.");
  }
  const sequence = assets.filter((item) => item.token).length + 1;
  const whole = supplyUnits(asset.value);
  if (whole === "0") fail("A numeric asset value is required to set token supply.");
  asset.token = {
    standard: asset.assessment.standard,
    name: `${asset.category || "RWA"} ${asset.id}`,
    symbol: symbolFor(asset.category, sequence),
    supply: whole,
    decimals: 18,
    assetHash: asset.dataHash,
    holder: asset.company,
    address: process.env.TOKEN_ADDRESS || null,
    chain: "EVM",
  };
  asset.status = "Tokenized";
  asset.chain = {
    registry: process.env.REGISTRY_ADDRESS || null,
    method: "tokenize",
    args: {
      dataHash: asset.dataHash,
      name: asset.token.name,
      symbol: asset.token.symbol,
      supply: asset.token.supply,
      holder: asset.token.holder,
    },
  };
  asset.updatedAt = new Date().toISOString();
  writeAll(assets);
  return asset;
}

export function recordRepayment(id, body = {}) {
  const assets = readAll();
  const asset = assets.find((item) => item.id === id);
  if (!asset) fail("Asset not found.", 404);
  if (asset.status !== "Active" && asset.status !== "Tokenized") fail("Repayments start after tokenization.");
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) fail("Enter a repayment amount.");
  asset.payments.push({
    amount,
    kind: body.kind === "principal" ? "principal" : "interest",
    recordedAt: new Date().toISOString(),
  });
  const paid = asset.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const principal = Number(asset.token?.supply || 0);
  asset.status = principal > 0 && paid >= principal ? "Repaid" : "Active";
  asset.chain = {
    registry: process.env.DISTRIBUTOR_ADDRESS || null,
    method: "distribute",
    args: {
      assetToken: asset.token?.address || null,
      amount: String(amount),
      kind: body.kind === "principal" ? "principal" : "interest",
    },
  };
  asset.updatedAt = new Date().toISOString();
  writeAll(assets);
  return asset;
}

function loadAbi(name) {
  const artifact = path.resolve("contracts", "artifacts", `${name}.json`);
  if (!fs.existsSync(artifact)) return null;
  return JSON.parse(fs.readFileSync(artifact, "utf8")).abi;
}

export function contractSurface() {
  const names = [
    "RoleAccessControl",
    "AssetRegistry",
    "InvoicePoolToken",
    "TokenizationContract",
    "RwaUtilityToken",
    "SettlementWaterfall",
    "PaymentManager",
    "InvestmentPool",
    "RwaStaking",
    "GovernanceController",
    "FeeTreasury",
    "TokenVestingVault",
    "OracleDataBridge",
    "EmergencyPauseController",
  ];
  return {
    standards: ["ERC-20", "ERC-721"],
    statuses: STATUSES,
    contracts: names,
    abi: Object.fromEntries(names.map((name) => [name, loadAbi(name)])),
    registry: process.env.REGISTRY_ADDRESS || null,
    distributor: process.env.DISTRIBUTOR_ADDRESS || null,
    anchor: "SHA-256 of the off-chain asset record, stored on-chain as bytes32.",
  };
}
