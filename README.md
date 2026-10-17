# AI-Powered RWA Invoice Finance Platform

Compliance-first invoice financing platform in JavaScript, combining off-chain operations and AI risk controls with on-chain asset state and settlement rails.

## Project Layout

- `web`: React investor/issuer/ops portal.
- `api`: Express API plus worker entrypoint.
- `contracts`: Solidity contracts and tests.
- `infra`: Local infrastructure and runtime templates.
- `TOKENOMICS.md`: token utility, allocation, vesting, fee flow, and governance model.

## Key Capabilities Implemented

- Invoice pool lifecycle state machine with strict transitions.
- KYC/KYB check stubs plus investor allowlist gating.
- Core APIs for onboarding, verification, investment, repayments, and settlement runs.
- Tokenomics APIs for overview, staking, fee distribution, and governance lifecycle.
- AI risk snapshot generation (credit/fraud/yield proxy outputs with model versioning).
- On-chain primitives:
  - `AssetRegistry` lifecycle anchoring.
  - `InvoicePoolToken` transfer-restricted ERC-20 with snapshots.
  - `SettlementWaterfall` epoch distribution logic.
  - `RoleAccessControl` role framework.
- Tokenomics primitives:
  - `RwaUtilityToken` fixed-cap utility token.
  - `RwaStaking` staking and reward distribution.
  - `GovernanceController` phased governance controls.
  - `TokenVestingVault` cliff and linear vesting logic.
  - `FeeTreasury` staker/treasury/burn fee allocation.
- Integration worker jobs:
  - Chain indexer.
  - Oracle sync.
  - Bank reconciliation.
  - Risk refresh.

## Security Baseline

- JWT auth + role-based authorization middleware.
- Audit event emission for operationally significant actions.
- Allowlist transfer/investment controls.
- Schema validation for request bodies using Zod.
- Smart contract role checks and restricted privileged actions.

## Local Development

1. Install dependencies:
   - `npm install`
2. Start services:
   - API: `npm run dev:api`
   - Worker: `npm run dev:worker`
   - Web: `npm run dev:web`
3. Run tests:
   - `npm run test`
4. Optional local infra:
   - `docker compose -f infra/docker-compose.yml up -d`

## Next Production Steps

- Replace in-memory stores with PostgreSQL + Redis repositories and queue-backed workers.
- Connect real KYC/KYB, sanctions, and banking providers.
- Wire contract interactions via deployment pipeline and robust signer/key custody.
- Add observability stack (OpenTelemetry, metrics, alerting) and compliance reporting exports.
