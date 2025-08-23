import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [hasSBT, setHasSBT] = useState(false);

  // Avalanche C-Chain configuration
  const AVALANCHE_CHAIN_ID = '0xa86a'; // 43114 in hex
  const AVALANCHE_RPC = 'https://api.avax.network/ext/bc/C/rpc';

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask or Avalanche Wallet!');
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const web3Signer = await web3Provider.getSigner();
      const network = await web3Provider.getNetwork();

      setAccount(accounts[0]);
      setProvider(web3Provider);
      setSigner(web3Signer);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      // Check if user is on Avalanche network
      if (Number(network.chainId) !== 43114) {
        await switchToAvalanche();
      }

      // Check SBT status (mock for now)
      checkSBTStatus(accounts[0]);

    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const switchToAvalanche = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: AVALANCHE_CHAIN_ID }],
      });
    } catch (switchError) {
      // If network doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: AVALANCHE_CHAIN_ID,
              chainName: 'Avalanche C-Chain',
              nativeCurrency: {
                name: 'AVAX',
                symbol: 'AVAX',
                decimals: 18,
              },
              rpcUrls: [AVALANCHE_RPC],
              blockExplorerUrls: ['https://snowtrace.io/'],
            }],
          });
        } catch (addError) {
          console.error('Error adding Avalanche network:', addError);
        }
      }
    }
  };

  const checkSBTStatus = async (address) => {
    // Mock SBT check - replace with actual contract call
    // For demo purposes, assume user has SBT if address contains '0'
    setHasSBT(address.includes('0'));
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setIsConnected(false);
    setChainId(null);
    setHasSBT(false);
  };

  useEffect(() => {
    // Check if wallet is already connected
    const checkConnection = async () => {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts'
        });
        if (accounts.length > 0) {
          connectWallet();
        }
      }
    };

    checkConnection();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setAccount(accounts[0]);
          checkSBTStatus(accounts[0]);
        }
      });

      window.ethereum.on('chainChanged', (chainId) => {
        setChainId(parseInt(chainId, 16));
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  const value = {
    account,
    provider,
    signer,
    isConnected,
    chainId,
    hasSBT,
    connectWallet,
    disconnectWallet,
    switchToAvalanche
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};