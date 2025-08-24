const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

async function main() {
  const rpc = process.env.RPC_URL || 'http://127.0.0.1:8545';
  const pk = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(pk, provider);

  const artifactPath = path.join(__dirname, '..', 'artifacts', 'contracts', 'CivicSphereDAO.sol', 'CivicSphereDAO.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  const contract = await factory.deploy();
  const receipt = await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log('DAO deployed at:', address);
}

main().catch((e) => { console.error(e); process.exit(1); });
