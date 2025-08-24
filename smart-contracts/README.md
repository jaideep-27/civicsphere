# CivicSphere Smart Contracts

This folder contains a minimal Hardhat setup compatible with Node 18.

Quick start (Windows PowerShell):

1. Install deps
   - cd smart-contracts
   - npm install
2. Compile contracts
   - npm run compile
3. Copy artifact to frontend
   - npm run copy-artifact

The artifact is placed at civicsphere-frontend/public/dao/CivicSphereDAO.json so the app can load it at runtime (DAO Tools → Deploy DAO).

Notes:
- We intentionally avoid hardhat@3 since it requires Node 20+. Using hardhat@2.22.x works with Node 18.
- The sample CivicSphereDAO.sol is simple and meant for testing on Fuji.
