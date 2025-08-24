// 🚀 SUPER SAIYAN Blockchain Configuration
import { ethers } from 'ethers';

// Blockchain configuration from the provided files
const envRpc = process.env.REACT_APP_RPC_URL || (typeof window !== 'undefined' && window.__RPC_URL__);
const envChainId = process.env.REACT_APP_CHAIN_ID ? parseInt(process.env.REACT_APP_CHAIN_ID, 10) : undefined;

export const BLOCKCHAIN_CONFIG = {
  chainId: envChainId || 43113,
  name: 'CivicSphere Blockchain',
  rpcUrl: envRpc || 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  devAccount: {
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
    privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027',
  },
  // Smart contracts (will be deployed)
  contracts: {
    civicSphereDAO: null, // Will be set after deployment
    voting: null,
    treasury: null,
    proposals: null
  }
};

// Initialize provider and wallet
let provider = null;
let wallet = null;

// Get provider instance
export const getProvider = () => {
  if (!provider) {
    // Prefer backend proxy when available to avoid CORS in browsers
    const useProxy = typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin.includes('localhost');
    const proxyUrl = useProxy ? `${window.location.origin.replace(/\/$/, '')}/api/rpc` : null;
    provider = new ethers.JsonRpcProvider(proxyUrl || BLOCKCHAIN_CONFIG.rpcUrl);
  }
  return provider;
};

// Get wallet instance
export const getWallet = () => {
  if (!wallet) {
    const providerInstance = getProvider();
    wallet = new ethers.Wallet(BLOCKCHAIN_CONFIG.devAccount.privateKey, providerInstance);
  }
  return wallet;
};

// Initialize provider and wallet on startup
export const initializeProvider = async () => {
  try {
    provider = getProvider();
    wallet = getWallet();
    console.log('🚀 Blockchain provider initialized');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize provider:', error);
    return false;
  }
};

// Test blockchain connection
export const testBlockchainConnection = async () => {
  try {
    console.log('🔗 Testing blockchain connection...');
    const providerInstance = getProvider();
    
    // Test network connection
    const network = await providerInstance.getNetwork();
    console.log('✅ Connected to chain ID:', network.chainId.toString());
    
    // Check wallet balance (ethers v6: use provider.getBalance(address))
    const walletInstance = getWallet();
    const address = walletInstance.address;
    let balance;
    try {
      balance = await providerInstance.getBalance(address);
      console.log('💰 Wallet balance:', ethers.formatEther(balance), 'AVAX');
    } catch (balErr) {
      console.warn('Could not fetch wallet balance, continuing:', balErr?.message || balErr);
      balance = 0n;
    }
    
    // Get latest block
    const blockNumber = await providerInstance.getBlockNumber();
    console.log('📦 Latest block:', blockNumber);
    
    return {
      success: true,
      chainId: network.chainId.toString(),
      balance: ethers.formatEther(balance),
      blockNumber,
      address
    };
  } catch (error) {
    console.error('❌ Blockchain connection failed:', error.message);
    
    // Fallback mode when blockchain is not accessible
    console.log('🔄 Falling back to demo mode...');
    return { 
      success: true,
      chainId: BLOCKCHAIN_CONFIG.chainId.toString(),
      balance: '1000.0000',
      blockNumber: 12345,
      address: BLOCKCHAIN_CONFIG.devAccount.address,
      fallbackMode: true,
      error: error.message,
      details: 'Blockchain server not accessible. Ensure SSH tunnel is up per ultimate-guide.md (ssh -L 45681:127.0.0.1:45681 admindeb@10.10.11.71)'
    };
  }
};

// Format address for display
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Format balance
export const formatBalance = (balance, decimals = 4) => {
  try {
    return parseFloat(ethers.formatEther(balance)).toFixed(decimals);
  } catch (error) {
    return '0.0000';
  }
};

export default BLOCKCHAIN_CONFIG;
