# CivicSphere Developer Runbook (Windows PowerShell)

A concise, repeatable checklist to bring up CivicSphere with the local Avalanche chain every time—fast, reliable, and with guardrails to avoid common pitfalls.

---

## TL;DR — Daily Startup (Production-like on local)

1) Start the backend API

```powershell
cd C:\Users\amara\CivicSphere\CivicSphere\backend
npm run dev
```

2) Choose blockchain connection (Windows)

- Recommended fallback (no SSH): use Avalanche Fuji public RPC

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\switch-rpc.ps1 -Mode fuji
```

- If your SSH access is enabled and open (port provided by admin), you can use the tunnel instead:

```powershell
# Open tunnel to blockchain host (10.10.11.71); replace -Port if SSH uses a non-default port
C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\switch-rpc.ps1 -Mode tunnel
C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\setup-tunnel.ps1 -User admindeb -RemoteHost 10.10.11.71 -LocalPort 45681 -RemotePort 45681 -Port 22
```

3) Verify RPC health (Fuji or tunnel)

```powershell
C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\test-connection.ps1
# Expect chainId 0xa869, latest block, and a non-zero balance on dev account
```

4) Start the frontend

```powershell
cd C:\Users\amara\CivicSphere\CivicSphere\civicsphere-frontend
npm start
```

Optional: Start frontend and backend together (still open the tunnel separately)

```powershell
cd C:\Users\amara\CivicSphere\CivicSphere\civicsphere-frontend
npm run dev
```

---

## One-time Setup (or after cloning)

- Install Node.js (v18+ recommended).
- Verify tools:

```powershell
node -v
npm -v
ssh -V
```

- Install dependencies:

```powershell
# Backend deps
cd C:\Users\amara\CivicSphere\CivicSphere\backend
npm install

# Frontend deps
cd C:\Users\amara\CivicSphere\CivicSphere\civicsphere-frontend
npm install
```

- Environment files (pre-created here; adjust if needed):
  - Backend: `CivicSphere/.env`
    - `PORT=5000`
    - `AVALANCHE_RPC_URL=http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc`
    - `JWT_SECRET=...`
  - Frontend: `civicsphere-frontend/.env.development`
    - `REACT_APP_CHAIN_ID=43113`
    - `REACT_APP_RPC_URL=http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc`

The frontend automatically prefers the backend JSON-RPC proxy at `http://localhost:5000/api/rpc` to avoid browser CORS. Use `switch-rpc.ps1` to change targets.

---

## Verification Checklist

- Backend health:

```powershell
# Health
Invoke-RestMethod -Uri http://localhost:5000/api/health | ConvertTo-Json -Depth 5

# (Optional) RPC proxy probe — returns error if tunnel is down, success JSON when up
Invoke-RestMethod -Uri http://localhost:5000/api/rpc -Method Post -Body '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' -ContentType 'application/json' | ConvertTo-Json -Depth 5
```

- Tunnel/RPC:

```powershell
# Quick port test
Test-NetConnection -ComputerName localhost -Port 45681

# Full RPC tests (chainId, block, balance)
C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\test-connection.ps1
```

- Frontend UI:
  - Open the app in the browser (npm start opens) and go to Super Saiyan Dashboard.
  - Blockchain status alert should show chainId, block, and balance when tunnel is up.
  - Without tunnel, the app runs in safe demo mode (no crashes) and actions simulate with mock tx hashes.

---

## MetaMask (Recommended)

- Add network:
  - RPC: `http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc`
  - Chain ID: `43113` (0xa869)
  - Symbol: `AVAX`
- Import dev account (dev only!): `56289e99c94b...` (never use on mainnet)
- Connect wallet in the UI and switch to the network if prompted.

---

## Day-to-Day Operations

- Deploy DAO (when RPC is up): Use the Deploy button in the dashboard. The address will populate in runtime config. If you already have a deployed address, set it in `BLOCKCHAIN_CONFIG.contracts.civicSphereDAO` (frontend) or wire a persistence layer for this address.
- Votes / Proposals / Deposits:
  - With tunnel up: real tx via RPC.
  - With tunnel down: simulated success with mock tx hashes (keeps UI running, avoids interruptions).

---

## Troubleshooting (Fast)

- Backend shows as unavailable (ERR_CONNECTION_REFUSED at :5000):
  - Start it: `cd backend; npm run dev`
  - Re-check: `Invoke-RestMethod http://localhost:5000/api/health`

- RPC errors / chain calls fail:
  - Fastest path: switch to Fuji public RPC
    ```powershell
    C:\Users\amara\CivicSphere\CivicSphere\blockchain-docs\switch-rpc.ps1 -Mode fuji
    ```
  - If using SSH: ensure tunnel window is open and running: `blockchain-docs/setup-tunnel.ps1` then verify with `blockchain-docs/test-connection.ps1` (expect chainId 0xa869)

- PowerShell blocks scripts:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

- Port 45681 in use / tunnel fails:

```powershell
netstat -ano | findstr 45681
# Find the PID in the output and terminate if needed
Stop-Process -Id <PID> -Force
```

- Stale frontend env:
  - Stop the CRA dev server (Ctrl+C) and restart `npm start` after changing `.env.development`.

- Double-running nodemon:
  - Close extra terminals or press Ctrl+C in duplicates; keep one backend instance.

- Voting says DAO contract required when RPC is up:
  - Deploy DAO first from the UI, or set the deployed address in the runtime config and refresh.

---

## Optional: Combined Dev Runner

You can start backend + frontend from the frontend folder:

```powershell
cd C:\Users\amara\CivicSphere\CivicSphere\civicsphere-frontend
npm run dev
```

Still open the tunnel separately in another terminal using `setup-tunnel.ps1`.

---

## Stop Everything Cleanly

- Frontend: Ctrl+C in the terminal window
- Backend (nodemon): Ctrl+C (or type `rs` to restart)
- SSH Tunnel: Ctrl+C in the tunnel window

---

## Reference

- Backend API: http://localhost:5000/api
  - Health: /api/health
  - RPC Proxy: /api/rpc
- Avalanche RPC (via tunnel): http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc
- Chain ID: 43113 (0xa869)

Stay consistent with this runbook and you’ll avoid bad states and transient errors while developing.
