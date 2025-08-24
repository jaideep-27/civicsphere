import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { testBlockchainConnection, getProvider, getWallet, BLOCKCHAIN_CONFIG, formatAddress, formatBalance } from '../blockchain/config.js';
import { CivicSphereDAO, setDAOArtifact } from '../blockchain/contracts.js';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  // Wallet state
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Blockchain state
  const [blockchainStatus, setBlockchainStatus] = useState(null);
  const [dao, setDao] = useState(null);
  const [daoContract, setDAOContract] = useState(null);
  const [treasuryBalance, setTreasuryBalance] = useState('0.0000');
  
  // Notification state
  const [notifications, setNotifications] = useState([]);

  // Allow simulations even when RPC is reachable but DAO isn't deployed yet
  const SIMULATE_ON_NO_DAO = true;

  // Prefer Core Wallet if multiple providers are injected
  const getInjectedProvider = () => {
    if (typeof window === 'undefined') return null;
    const eth = window.ethereum;
    const core = window.avalanche || window.core || null; // Core sometimes exposes window.avalanche
    if (eth && Array.isArray(eth.providers) && eth.providers.length > 0) {
      // Pick Core-flavored provider first
      const coreProv = eth.providers.find(p => p.isAvalanche || p.isCore || p.providerName === 'Core') || null;
      if (coreProv) return coreProv;
      // Fallback to the primary provider
      return eth.providers[0];
    }
    return core || eth || null;
  };
  
  // Add notification helper
  const addNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type, timestamp: new Date() }]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  };

  // Test and setup blockchain connection
  const initializeBlockchain = async () => {
    try {
      console.log('🚀 Initializing CivicSphere Blockchain...');
      const status = await testBlockchainConnection();
      setBlockchainStatus(status);
      
      if (status.success && !status.fallbackMode) {
        console.log('✅ Real blockchain connection established');
        setTreasuryBalance('0.0000'); // Real blockchain starts at 0, will be updated from contract
        
        // Try to initialize DAO contract if deployed
        await initializeDAOContract();
        
        return status;
      } else if (status.fallbackMode) {
        console.log('⚠️ Blockchain server not accessible, using fallback with real data structure');
        setTreasuryBalance('0.0000'); // Keep it real, no fake balances
        return status;
      } else {
        console.log('❌ Blockchain initialization failed');
        return status;
      }
    } catch (error) {
      console.error('❌ Blockchain initialization failed:', error);
      const errorStatus = { success: false, error: error.message };
      setBlockchainStatus(errorStatus);
      return errorStatus;
    }
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      setError(null);

      const injected = getInjectedProvider();
      if (!injected) {
        throw new Error('No EVM wallet detected. Please enable Core Wallet (or disable other extensions) and refresh.');
      }

      // Add CivicSphere network to MetaMask
      try {
        await injected.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: `0x${BLOCKCHAIN_CONFIG.chainId.toString(16)}`,
            chainName: BLOCKCHAIN_CONFIG.name,
            rpcUrls: [BLOCKCHAIN_CONFIG.rpcUrl],
            nativeCurrency: BLOCKCHAIN_CONFIG.nativeCurrency,
          }],
        });
      } catch (addError) {
        console.log('Network already added or user declined');
      }

      // Switch to our network
      try {
        await injected.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: `0x${BLOCKCHAIN_CONFIG.chainId.toString(16)}` }],
        });
      } catch (switchError) {
        console.log('Failed to switch network');
      }

      // Request account access
      const accounts = await injected.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please make sure MetaMask is unlocked.');
      }

      // Create provider and signer
  const web3Provider = new ethers.BrowserProvider(injected);
      const web3Signer = await web3Provider.getSigner();
      const network = await web3Provider.getNetwork();
      const accountBalance = await web3Provider.getBalance(accounts[0]);

      // Update state
      setAccount(accounts[0]);
      setProvider(web3Provider);
      setSigner(web3Signer);
      setChainId(network.chainId.toString());
      setBalance(ethers.formatEther(accountBalance));
      setIsConnected(true);

      console.log('✅ Wallet connected:', formatAddress(accounts[0]));
      console.log('💰 Balance:', formatBalance(accountBalance), 'AVAX');

    } catch (error) {
      console.error('❌ Failed to connect wallet:', error);
      setError(error.message);
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setBalance('0');
    setError(null);
    setIsConnected(false);
  };

  // Initialize DAO contract
  const initializeDAOContract = async () => {
    try {
      console.log('🔗 Initializing DAO contract...');
      // Dynamic import to avoid constructor issues
      const { CivicSphereDAO } = await import('../blockchain/contracts.js');
      const daoInstance = new CivicSphereDAO();

      // If we have an existing DAO address, initialize it
      const { BLOCKCHAIN_CONFIG } = await import('../blockchain/config.js');
      // Load from localStorage if not wired yet
      try {
        if (!BLOCKCHAIN_CONFIG.contracts.civicSphereDAO) {
          const saved = typeof window !== 'undefined' ? window.localStorage.getItem('civicSphereDaoAddress') : null;
          if (saved) {
            BLOCKCHAIN_CONFIG.contracts.civicSphereDAO = saved;
          }
        }
      } catch {}
      if (BLOCKCHAIN_CONFIG.contracts.civicSphereDAO) {
        daoInstance.address = BLOCKCHAIN_CONFIG.contracts.civicSphereDAO;
        if (signer) {
          await daoInstance.initialize(signer);
        } else if (provider) {
          await daoInstance.initialize(provider);
        } else {
          // As a fallback, initialize with a read-only provider
          const readProvider = getProvider();
          await daoInstance.initialize(readProvider);
        }
      }

      // Store to state for consumers, but also return instance for immediate use
      setDao(daoInstance);
      setDAOContract(daoInstance);
      console.log(BLOCKCHAIN_CONFIG.contracts.civicSphereDAO ? '✅ DAO contract initialized' : '⚠️ DAO address not set yet');
      return daoInstance;
    } catch (error) {
      console.error('❌ Failed to initialize DAO contract:', error);
      console.log('⚠️ DAO features will be limited');
      return null;
    }
  };

  // Deploy DAO contract
  const deployDAO = async () => {
    try {
      setIsLoading(true);
      console.log('🚀 Deploying CivicSphere DAO...');
      
      const status = await testBlockchainConnection();
      if (!status.success || status.fallbackMode) {
        throw new Error(`Cannot deploy DAO: ${status.error}`);
      }
      
      // If we don't have a signer, try to connect wallet first
      if (!signer) {
        console.log('📝 No signer available, connecting wallet...');
        await connectWallet();
        if (!signer) {
          throw new Error('Wallet connection required for deployment');
        }
      }
      
  const dao = new CivicSphereDAO();
  const deployResult = await dao.deploy();
      
      if (deployResult.success) {
  await dao.initialize(signer); // Initialize with signer after deployment
  setDAOContract(dao);
  setDao(dao); // Set both states
  BLOCKCHAIN_CONFIG.contracts.civicSphereDAO = deployResult.address;
  try { window.localStorage.setItem('civicSphereDaoAddress', deployResult.address); } catch {}
        console.log('✅ DAO deployed successfully:', deployResult.address);
        addNotification('DAO deployed successfully!', 'success');
        return { success: true, address: deployResult.address };
      } else {
        const msg = deployResult.error || 'Deployment failed';
        if (/No real DAO bytecode/i.test(msg)) {
          addNotification('No compiled DAO found. Running in simulated mode until a real contract is added.', 'warning');
        }
        throw new Error(msg);
      }
    } catch (error) {
      console.error('❌ DAO deployment failed:', error);
      addNotification(`DAO deployment failed: ${error.message}`, 'error');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Create community on blockchain
  const createCommunityOnChain = async (name, description) => {
    try {
      setIsLoading(true);
      console.log(`🏘️ Creating community "${name}" on blockchain...`);
      
      const status = await testBlockchainConnection();
      if (!status.success) {
        throw new Error(`Cannot create community: ${status.error}`);
      }

      if (status.fallbackMode) {
        // Simulate a success in demo mode to keep UX smooth
        const mock = { success: true, txHash: '0xdemo-create-community', communityId: Date.now().toString(), fallbackMode: true };
        console.log('⚠️ Blockchain unavailable, simulating community creation:', mock);
        return mock;
      }
      
      let daoInstance = daoContract || dao;
      if (!daoInstance) {
        console.log('⚠️ DAO contract not found, trying to initialize...');
        daoInstance = await initializeDAOContract();
      }
      if (!daoInstance || !daoInstance.address) {
        if (SIMULATE_ON_NO_DAO) {
          const mock = { success: true, txHash: '0xdemo-create-community-no-dao', communityId: Date.now().toString(), simulated: true };
          console.log('ℹ️ No DAO deployed yet. Simulating community creation:', mock);
          addNotification('No DAO deployed yet. Simulated community creation.', 'info');
          return mock;
        }
        throw new Error('DAO contract is required to create communities');
      }
      
      if (!signer) {
        console.log('📝 No signer available, connecting wallet...');
        await connectWallet();
        if (!signer) {
          throw new Error('Wallet connection required for community creation');
        }
      }
      
      const result = await daoInstance.createCommunity(name, description, signer);
      
      if (result.success) {
        console.log('✅ Community created successfully:', result);
        addNotification(`Community "${name}" created successfully!`, 'success');
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('❌ Community creation failed:', error);
      addNotification(`Community creation failed: ${error.message}`, 'error');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Create proposal on blockchain
  const createProposalOnChain = async (communityId, title, description, amount) => {
    try {
      setIsLoading(true);
      console.log(`📝 Creating proposal "${title}" for ${amount} AVAX...`);
      
      const status = await testBlockchainConnection();
      if (!status.success) {
        throw new Error(`Cannot create proposal: ${status.error}`);
      }

      if (status.fallbackMode) {
        const mock = { success: true, txHash: '0xdemo-create-proposal', proposalId: Date.now().toString(), fallbackMode: true };
        console.log('⚠️ Blockchain unavailable, simulating proposal creation:', mock);
        return mock;
      }
      
      let daoInstance = daoContract || dao;
      if (!daoInstance) {
        console.log('⚠️ DAO contract not found, trying to initialize...');
        daoInstance = await initializeDAOContract();
      }
      if (!daoInstance || !daoInstance.address) {
        if (SIMULATE_ON_NO_DAO) {
          const mock = { success: true, txHash: '0xdemo-create-proposal-no-dao', proposalId: Date.now().toString(), simulated: true };
          console.log('ℹ️ No DAO deployed yet. Simulating proposal creation:', mock);
          addNotification('No DAO deployed yet. Simulated proposal creation.', 'info');
          return mock;
        }
        throw new Error('DAO contract is required to create proposals');
      }
      
      if (!signer) {
        console.log('📝 No signer available, connecting wallet...');
        await connectWallet();
        if (!signer) {
          throw new Error('Wallet connection required for proposal creation');
        }
      }
      
      const result = await daoInstance.createProposal(title, description, amount, signer);
      
      if (result.success) {
        console.log('✅ Proposal created successfully:', result);
        addNotification(`Proposal "${title}" created successfully!`, 'success');
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('❌ Proposal creation failed:', error);
      addNotification(`Proposal creation failed: ${error.message}`, 'error');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Vote on proposal
  const voteOnProposal = async (proposalId, support) => {
    try {
      setIsLoading(true);
      console.log(`🗳️ Voting ${support ? 'FOR' : 'AGAINST'} proposal #${proposalId}...`);
      
      const status = await testBlockchainConnection();
      if (!status.success) {
        throw new Error(`Cannot vote on proposal: ${status.error}`);
      }

      if (status.fallbackMode) {
        const mock = { success: true, txHash: '0xdemo-vote', fallbackMode: true };
        console.log('⚠️ Blockchain unavailable, simulating vote result:', mock);
        return mock;
      }
      
      let daoInstance = daoContract || dao;
      if (!daoInstance) {
        console.log('⚠️ DAO contract not found, trying to initialize...');
        daoInstance = await initializeDAOContract();
      }
      if (!daoInstance || !daoInstance.address) {
        if (SIMULATE_ON_NO_DAO) {
          const mock = { success: true, txHash: '0xdemo-vote-no-dao', simulated: true };
          console.log('ℹ️ No DAO deployed yet. Simulating vote:', mock);
          addNotification('No DAO deployed yet. Simulated vote.', 'info');
          return mock;
        }
        throw new Error('DAO contract is required for voting');
      }
      
      if (!signer) {
        console.log('📝 No signer available, connecting wallet...');
        await connectWallet();
        if (!signer) {
          throw new Error('Wallet connection required for voting');
        }
      }
      
      const result = await daoInstance.vote(proposalId, support, signer);
      
      if (result.success) {
        console.log('✅ Vote cast successfully:', result);
        addNotification(`Vote cast ${support ? 'FOR' : 'AGAINST'} proposal successfully!`, 'success');
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('❌ Voting failed:', error);
      addNotification(`Voting failed: ${error.message}`, 'error');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Deposit funds to treasury
  const depositToTreasury = async (amount) => {
    try {
      setIsLoading(true);
      console.log(`💰 Depositing ${amount} AVAX to treasury...`);
      
      const status = await testBlockchainConnection();
      if (!status.success) {
        throw new Error(`Cannot deposit to treasury: ${status.error}`);
      }

      if (status.fallbackMode) {
        const newBalance = (parseFloat(treasuryBalance || '0') + parseFloat(amount || '0')).toFixed(4);
        setTreasuryBalance(newBalance);
        const mock = { success: true, txHash: '0xdemo-deposit', fallbackMode: true };
        console.log('⚠️ Blockchain unavailable, simulating treasury deposit:', mock);
        return mock;
      }
      
      let daoInstance = daoContract || dao;
      if (!daoInstance) {
        console.log('⚠️ DAO contract not found, trying to initialize...');
        daoInstance = await initializeDAOContract();
      }
      if (!daoInstance || !daoInstance.address) {
        if (SIMULATE_ON_NO_DAO) {
          const newBalance = (parseFloat(treasuryBalance || '0') + parseFloat(amount || '0')).toFixed(4);
          setTreasuryBalance(newBalance);
          const mock = { success: true, txHash: '0xdemo-deposit-no-dao', simulated: true };
          console.log('ℹ️ No DAO deployed yet. Simulating treasury deposit:', mock);
          addNotification('No DAO deployed yet. Simulated treasury deposit.', 'info');
          return mock;
        }
        throw new Error('DAO contract is required for treasury operations');
      }
      
      if (!signer) {
        console.log('📝 No signer available, connecting wallet...');
        await connectWallet();
        if (!signer) {
          throw new Error('Wallet connection required for treasury deposit');
        }
      }
      
      const result = await daoInstance.depositFunds(amount, signer);
      
      if (result.success) {
        console.log('✅ Funds deposited successfully:', result);
        addNotification(`${amount} AVAX deposited to treasury!`, 'success');
        
        // Refresh treasury balance
        const treasuryResult = await daoInstance.getTreasuryBalance();
        if (treasuryResult.success) {
          setTreasuryBalance(treasuryResult.balance);
        }
        
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('❌ Treasury deposit failed:', error);
      addNotification(`Treasury deposit failed: ${error.message}`, 'error');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Switch to Avalanche (for compatibility)
  const switchToAvalanche = async () => {
    return connectWallet(); // Our connectWallet already handles network switching
  };

  // Fetch proposals from blockchain
  const fetchProposals = async () => {
    try {
      if (!dao && !daoContract) {
        console.log('⚠️ DAO contract not available, initializing...');
        await initializeDAOContract();
        if (!dao && !daoContract) {
          console.log('⚠️ No DAO contract available, returning empty proposals');
          return { success: false, proposals: [], error: 'DAO contract not available' };
        }
      }
      
      const daoInstance = dao || daoContract;
      const result = await daoInstance.getProposals(1, 10);
      
      if (result.success) {
        console.log(`✅ Fetched ${result.proposals.length} proposals from blockchain`);
        return result;
      } else {
        console.log('⚠️ Failed to fetch proposals:', result.error);
        return { success: false, proposals: [], error: result.error };
      }
    } catch (error) {
      console.error('❌ Error fetching proposals:', error);
      return { success: false, proposals: [], error: error.message };
    }
  };

  // Fetch communities from blockchain
  const fetchCommunities = async () => {
    try {
      if (!dao && !daoContract) {
        console.log('⚠️ DAO contract not available, initializing...');
        await initializeDAOContract();
        if (!dao && !daoContract) {
          console.log('⚠️ No DAO contract available, returning empty communities');
          return { success: false, communities: [], error: 'DAO contract not available' };
        }
      }
      
      const daoInstance = dao || daoContract;
      const result = await daoInstance.getCommunities(1, 10);
      
      if (result.success) {
        console.log(`✅ Fetched ${result.communities.length} communities from blockchain`);
        return result;
      } else {
        console.log('⚠️ Failed to fetch communities:', result.error);
        return { success: false, communities: [], error: result.error };
      }
    } catch (error) {
      console.error('❌ Error fetching communities:', error);
      return { success: false, communities: [], error: error.message };
    }
  };

  // Refresh treasury balance
  const refreshTreasuryBalance = async () => {
    try {
      if (!dao && !daoContract) {
        await initializeDAOContract();
      }
      
      const daoInstance = dao || daoContract;
      if (daoInstance) {
        const result = await daoInstance.getTreasuryBalance();
        if (result.success) {
          setTreasuryBalance(result.balance);
          return result.balance;
        }
      }
      return '0.0000';
    } catch (error) {
      console.error('❌ Error refreshing treasury balance:', error);
      return '0.0000';
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (isMetaMaskInstalled()) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else if (accounts[0] !== account) {
          connectWallet();
        }
      };

      const handleChainChanged = (chainId) => {
        // Reload the page on chain change as recommended by MetaMask
        window.location.reload();
      };

      const handleDisconnect = () => {
        disconnectWallet();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      window.ethereum.on('disconnect', handleDisconnect);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
          window.ethereum.removeListener('disconnect', handleDisconnect);
        }
      };
    }
  }, [account]);

  // Initialize blockchain on component mount
  useEffect(() => {
    initializeBlockchain();
  }, []);

  // Auto-connect if previously connected
  useEffect(() => {
    if (isMetaMaskInstalled()) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then(accounts => {
          if (accounts.length > 0) {
            connectWallet();
          }
        })
        .catch(console.error);
    }
  }, []);

  const value = {
    // Wallet state
    account,
    provider,
    signer,
    chainId,
    balance,
    isConnecting,
    isLoading,
    error,
    isConnected,
    isMetaMaskInstalled: isMetaMaskInstalled(),
    
    // Blockchain state
    blockchainStatus,
    dao,
    daoContract,
    treasuryBalance,
    
    // Legacy compatibility
    hasSBT: true, // Mock for now
    
    // Wallet functions
    connectWallet,
    disconnectWallet,
    switchToAvalanche,
    
    // Blockchain functions
    initializeBlockchain,
    deployDAO,
    createCommunityOnChain,
    createProposalOnChain,
    voteOnProposal,
    depositToTreasury,
    // Admin helpers
    setDaoAddress: (addr) => {
      try {
        if (addr && /^0x[a-fA-F0-9]{40}$/.test(addr)) {
          BLOCKCHAIN_CONFIG.contracts.civicSphereDAO = addr;
          window.localStorage.setItem('civicSphereDaoAddress', addr);
          initializeDAOContract();
          addNotification('DAO address saved and loaded.', 'success');
        } else {
          addNotification('Invalid DAO address format.', 'error');
        }
      } catch (e) { addNotification('Failed to save DAO address.', 'error'); }
    },
    setDaoArtifact: async (artifactJson) => {
      try {
        const { abi, bytecode } = artifactJson || {};
        setDAOArtifact(abi, bytecode);
        addNotification('DAO artifact loaded. You can deploy now.', 'success');
      } catch (e) {
        addNotification('Invalid artifact file. Expect { abi: [...], bytecode: "0x..." }', 'error');
      }
    },
    
    // Data fetching functions
    fetchProposals,
    fetchCommunities,
    refreshTreasuryBalance,
    
    // Notification functions
    addNotification,
    notifications,
    
  // Utility functions
  formatAddress,
  formatBalance,
    
    // Config
    blockchainConfig: BLOCKCHAIN_CONFIG
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};