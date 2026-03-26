# Government Project Registry (Local MVP)

Simple local demo:
- Off-chain storage: PostgreSQL table (`projects`)
- On-chain checkpoint: Solidity contract (`GovernmentProjectRegistry`)
- Web app: Next.js + React + TypeScript

## Tech
- `apps/chain`: Hardhat + Solidity
- `apps/web`: Next.js API routes + UI

## What it does
1. Create a project record (`contractor`, `province`, `budget`) in the web UI.
2. API stores full record in PostgreSQL.
3. API computes a deterministic `keccak256` hash of the record.
4. Click "Anchor On-chain" to submit the hash + metadata to the contract.

## Local setup

### 1) Install dependencies
```bash
npm install
```

### 2) Start local chain
In terminal A:
```bash
npm run dev:chain
```

### 3) Deploy the contract
In terminal B:
```bash
npm run deploy:chain
```

Copy the deployed contract address from output.

### 4) Configure web env
```bash
cp apps/web/.env.example apps/web/.env.local
```
Set:
- `CONTRACT_ADDRESS` from step 3
- `ADMIN_PRIVATE_KEY` from one of Hardhat test accounts shown in terminal A
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=mysecret`
- `DB_NAME=postgres` (or your DB name)

### 5) (Optional) Create table manually
The app auto-creates the table on first API call.  
If you prefer manual init, run:
```bash
psql -h localhost -p 5432 -U postgres -d postgres -f apps/web/sql/init.sql
```

### 6) Start web app
In terminal C:
```bash
npm run dev:web
```

Open `http://localhost:3000`.

## Notes for Besu/Quorum later
- Keep the same Solidity contract and most backend logic.
- Change `RPC_URL` to your Besu/Quorum node endpoint.
- Replace `ADMIN_PRIVATE_KEY` with a funded key from that network.
