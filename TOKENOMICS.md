# Tokenomics Specification

## Utility Token

- Symbol: `RWAU`
- Total supply cap: `1,000,000,000` tokens
- Purpose: access, staking, governance participation, and incentives

## Allocation

- Ecosystem and rewards: 40%
- Team and founders: 20%
- Investors: 15%
- Treasury: 15%
- Advisors and partners: 10%

## Vesting Policy

- Team/founders: 12-month cliff, 36-month linear vesting
- Investors: 12-month cliff, 24-month linear vesting
- Advisors/partners: 6-month cliff, 24-month linear vesting

## Fee Flow

- Platform fee buckets: listing, transaction, service
- Distribution path:
  - Staking rewards
  - Treasury reserves
  - Burn sink (optional deflation)

## Governance Phases

- `internal`: operator-controlled changes
- `hybrid`: mixed operator and token-holder influence
- `token_holder`: token-weighted governance model

## Code Mapping

- Token contract: `contracts/src/RwaUtilityToken.sol`
- Staking rewards: `contracts/src/RwaStaking.sol`
- Governance controller: `contracts/src/GovernanceController.sol`
- Vesting vault: `contracts/src/TokenVestingVault.sol`
- Fee treasury flow: `contracts/src/FeeTreasury.sol`
- API tokenomics service: `api/src/services/tokenomicsService.js`
- API tokenomics routes: `api/src/routes.js`
