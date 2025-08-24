// Web3/Ethers.js Integration Example
import { ethers } from 'ethers';

// Import the configuration
const BLOCKCHAIN_CONFIG = {
  chainId: 43113,
  name: 'MyBlockchain Local (Remote)',
  rpcUrl: 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  devAccount: {
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
    privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027',
  }
};

// Initialize provider and wallet
export const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_CONFIG.rpcUrl);
export const wallet = new ethers.Wallet(BLOCKCHAIN_CONFIG.devAccount.privateKey, provider);

// Test connection function
export async function testConnection() {
  try {
    console.log('🔗 Connecting to blockchain...');
    
    // Test network connection
    const network = await provider.getNetwork();
    console.log('✅ Connected to chain ID:', network.chainId.toString());
    
    // Check wallet balance
    const balance = await wallet.getBalance();
    console.log('💰 Wallet balance:', ethers.formatEther(balance), 'AVAX');
    
    // Get latest block
    const blockNumber = await provider.getBlockNumber();
    console.log('📦 Latest block:', blockNumber);
    
    return {
      success: true,
      chainId: network.chainId.toString(),
      balance: ethers.formatEther(balance),
      blockNumber
    };
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    return { success: false, error: error.message };
  }
}

// Send a test transaction
export async function sendTestTransaction(toAddress, amountInEther) {
  try {
    console.log('📤 Sending transaction...');
    
    const tx = await wallet.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amountInEther.toString())
    });
    
    console.log('🔄 Transaction sent:', tx.hash);
    
    // Wait for confirmation
    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed in block:', receipt.blockNumber);
    
    return { success: true, txHash: tx.hash, blockNumber: receipt.blockNumber };
  } catch (error) {
    console.error('❌ Transaction failed:', error.message);
    return { success: false, error: error.message };
  }
}

// Deploy a contract example
export async function deployContract(contractABI, contractBytecode, constructorArgs = []) {
  try {
    console.log('🚀 Deploying contract...');
    
    const factory = new ethers.ContractFactory(contractABI, contractBytecode, wallet);
    const contract = await factory.deploy(...constructorArgs);
    
    console.log('🔄 Contract deployment transaction:', contract.deploymentTransaction().hash);
    
    // Wait for deployment
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    
    console.log('✅ Contract deployed at:', address);
    
    return { success: true, address, contract };
  } catch (error) {
    console.error('❌ Contract deployment failed:', error.message);
    return { success: false, error: error.message };
  }
}

export default BLOCKCHAIN_CONFIG;
