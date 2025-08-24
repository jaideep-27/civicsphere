// Smart contract ABIs and interaction layer
import { ethers } from 'ethers';
import { getWallet, getProvider } from './config.js';

// 🏛️ CivicSphere DAO Smart Contract ABI
export const CIVICSPHERE_DAO_ABI = [
  // DAO Management
  "function createCommunity(string memory name, string memory description) public returns (uint256)",
  "function joinCommunity(uint256 communityId) public payable",
  "function approveMember(uint256 communityId, address member) public",
  "function getCommunity(uint256 communityId) public view returns (tuple(string name, string description, address admin, uint256 memberCount, bool active))",
  
  // Proposal System
  "function createProposal(uint256 communityId, string memory title, string memory description, uint256 amount) public returns (uint256)",
  "function voteOnProposal(uint256 proposalId, bool support) public",
  "function executeProposal(uint256 proposalId) public",
  "function getProposal(uint256 proposalId) public view returns (tuple(uint256 id, string title, string description, uint256 amount, uint256 votes, bool executed, address proposer))",
  
  // Treasury Management
  "function depositFunds() public payable",
  "function withdrawFunds(uint256 amount) public",
  "function getTreasuryBalance() public view returns (uint256)",
  "function getAllocatedFunds(uint256 communityId) public view returns (uint256)",
  
  // Governance
  "function setQuorum(uint256 communityId, uint256 quorum) public",
  "function setVotingPeriod(uint256 communityId, uint256 period) public",
  "function updateMembershipFee(uint256 communityId, uint256 fee) public",
  
  // Events
  "event CommunityCreated(uint256 indexed communityId, string name, address admin)",
  "event ProposalCreated(uint256 indexed proposalId, uint256 indexed communityId, string title, address proposer)",
  "event VoteCast(uint256 indexed proposalId, address indexed voter, bool support)",
  "event ProposalExecuted(uint256 indexed proposalId, bool success)",
  "event FundsDeposited(address indexed depositor, uint256 amount)",
  "event FundsWithdrawn(address indexed recipient, uint256 amount)"
];

// Simplified bytecode for deployment (this would normally be much longer)
export const CIVICSPHERE_DAO_BYTECODE = "0x608060405234801561001057600080fd5b50610000a165627a7a72305820000000000000000000000000000000000000000000000000000000000000000029";
// Heuristic: the placeholder is tiny; real compiled bytecode is much longer, but size varies by contract.
const DEFAULT_PLACEHOLDER = CIVICSPHERE_DAO_BYTECODE;

// Module-level override so the app can set a real artifact at runtime (via UI)
let ARTIFACT_OVERRIDE = null; // { abi, bytecode }

export function setDAOArtifact(abi, bytecode) {
  if (!Array.isArray(abi)) throw new Error('Invalid ABI');
  if (typeof bytecode !== 'string' || !bytecode.startsWith('0x')) throw new Error('Invalid bytecode');
  ARTIFACT_OVERRIDE = { abi, bytecode };
}

// Try to load a real artifact (abi + bytecode) from the public folder at runtime
async function loadArtifactFromPublic() {
  const candidates = [
    '/dao/CivicSphereDAO.json',
    '/dao-artifact.json'
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;
      const json = await res.json();
      const abi = json?.abi;
      const bytecode = json?.bytecode || json?.data?.bytecode || json?.evm?.bytecode?.object;
      if (abi && Array.isArray(abi) && typeof bytecode === 'string' && bytecode.startsWith('0x')) {
        console.log('🔍 Loaded DAO artifact from', url, 'bytecode length =', bytecode.length);
        return { abi, bytecode };
      }
    } catch {}
  }
  return null;
}

export class CivicSphereDAO {
  constructor(contractAddress = null) {
    this.address = contractAddress;
    this.contract = null;
    this.abi = CIVICSPHERE_DAO_ABI;
    this.bytecode = CIVICSPHERE_DAO_BYTECODE;
  }

  async _ensureArtifactLoaded() {
    // If we already have a non-default artifact loaded, skip
    if (this.bytecode && this.bytecode !== DEFAULT_PLACEHOLDER && this.bytecode.length > 10000) return;
    // Prefer explicit override from UI
    if (ARTIFACT_OVERRIDE) {
      this.abi = ARTIFACT_OVERRIDE.abi;
      this.bytecode = ARTIFACT_OVERRIDE.bytecode;
      return;
    }
    try {
      const art = await loadArtifactFromPublic();
      if (art) {
        this.abi = art.abi;
        this.bytecode = art.bytecode;
      }
    } catch {}
  }

  async initialize(walletOrProvider) {
    if (!this.address) {
      throw new Error('Contract address not set');
    }
  await this._ensureArtifactLoaded();
  this.contract = new ethers.Contract(this.address, this.abi, walletOrProvider);
    
    return this.contract;
  }

  // Deploy new DAO contract
  async deploy() {
    try {
  await this._ensureArtifactLoaded();
  // Guard: placeholder bytecode cannot be deployed
  if (!this.bytecode || this.bytecode === DEFAULT_PLACEHOLDER || this.bytecode.length < 500) {
        throw new Error('No real DAO bytecode configured');
      }
      const wallet = getWallet();
      if (!wallet) {
        throw new Error('Wallet not available for deployment');
      }

      console.log('🚀 Deploying CivicSphere DAO contract...');
  const factory = new ethers.ContractFactory(this.abi, this.bytecode, wallet);
      
      const contract = await factory.deploy();
      await contract.waitForDeployment();
      
      this.address = await contract.getAddress();
      this.contract = contract;
      
      console.log('✅ DAO contract deployed at:', this.address);
      
      return {
        success: true,
        address: this.address,
        txHash: contract.deploymentTransaction()?.hash
      };
    } catch (error) {
      console.error('❌ DAO deployment failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Community Management
  async createCommunity(name, description, signer = null) {
    try {
      if (!this.contract) {
        if (!signer) throw new Error('Signer required when contract not initialized');
  await this.initialize(signer);
      }
      
      const tx = await this.contract.createCommunity(name, description);
      const receipt = await tx.wait();
      
      // Try to parse community ID from logs
      let communityId = null;
      if (receipt.logs.length > 0) {
        try {
          const parsedLog = this.contract.interface.parseLog(receipt.logs[0]);
          communityId = parsedLog.args.communityId?.toString();
        } catch (e) {
          communityId = Date.now(); // Fallback to timestamp
        }
      }
      
      return {
        success: true,
        txHash: receipt.hash,
        communityId: communityId
      };
    } catch (error) {
      console.error('❌ Create community error:', error);
      return { success: false, error: error.message };
    }
  }

  // Proposal Management
  async createProposal(title, description, amount, signer = null) {
    try {
      if (!this.contract) {
        if (!signer) throw new Error('Signer required when contract not initialized');
  await this.initialize(signer);
      }
      
      // For now, use communityId = 1 as default, but this should be configurable
      const communityId = 1;
      
      const tx = await this.contract.createProposal(
        communityId,
        title,
        description,
        ethers.parseEther(amount.toString())
      );
      const receipt = await tx.wait();
      
      // Try to parse proposal ID from logs
      let proposalId = null;
      if (receipt.logs.length > 0) {
        try {
          const parsedLog = this.contract.interface.parseLog(receipt.logs[0]);
          proposalId = parsedLog.args.proposalId?.toString();
        } catch (e) {
          proposalId = Date.now(); // Fallback to timestamp
        }
      }
      
      return {
        success: true,
        txHash: receipt.hash,
        proposalId: proposalId
      };
    } catch (error) {
      console.error('❌ Create proposal error:', error);
      return { success: false, error: error.message };
    }
  }

  async vote(proposalId, support, signer = null) {
    try {
      if (!this.contract) {
        if (!signer) throw new Error('Signer required when contract not initialized');
  await this.initialize(signer);
      }
      
      const tx = await this.contract.voteOnProposal(proposalId, support);
      const receipt = await tx.wait();
      
      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (error) {
      console.error('❌ Vote error:', error);
      return { success: false, error: error.message };
    }
  }

  // Treasury Management
  async depositFunds(amount, signer = null) {
    try {
      if (!this.contract) {
        if (!signer) throw new Error('Signer required when contract not initialized');
  await this.initialize(signer);
      }
      
      const tx = await this.contract.depositFunds({
        value: ethers.parseEther(amount.toString())
      });
      const receipt = await tx.wait();
      
      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (error) {
      console.error('❌ Deposit funds error:', error);
      return { success: false, error: error.message };
    }
  }

  async getTreasuryBalance() {
    try {
      if (!this.contract) {
        // For read-only operations, we can use provider
        const { getProvider } = await import('./config.js');
        const provider = getProvider();
        await this.initialize(provider);
      }
      
      const balance = await this.contract.getTreasuryBalance();
      return {
        success: true,
        balance: ethers.formatEther(balance)
      };
    } catch (error) {
      console.error('❌ Get treasury balance error:', error);
      return { success: false, error: error.message, balance: '0.0000' };
    }
  }

  // Query functions
  async getProposals(startId = 1, count = 10) {
    try {
      if (!this.contract) {
        const { getProvider } = await import('./config.js');
        const provider = getProvider();
        await this.initialize(provider);
      }

      const proposals = [];
      for (let i = startId; i < startId + count; i++) {
        try {
          const proposal = await this.contract.getProposal(i);
          if (proposal.id > 0) {
            proposals.push({
              id: proposal.id.toString(),
              title: proposal.title,
              description: proposal.description,
              amount: ethers.formatEther(proposal.amount),
              votes: proposal.votes.toString(),
              executed: proposal.executed,
              proposer: proposal.proposer
            });
          }
        } catch (e) {
          // Proposal doesn't exist, break the loop
          break;
        }
      }

      return {
        success: true,
        proposals: proposals
      };
    } catch (error) {
      console.error('❌ Get proposals error:', error);
      return { success: false, error: error.message, proposals: [] };
    }
  }

  async getCommunities(startId = 1, count = 10) {
    try {
      if (!this.contract) {
        const { getProvider } = await import('./config.js');
        const provider = getProvider();
        await this.initialize(provider);
      }

      const communities = [];
      for (let i = startId; i < startId + count; i++) {
        try {
          const community = await this.contract.getCommunity(i);
          if (community.name && community.name.length > 0) {
            communities.push({
              id: i,
              name: community.name,
              description: community.description,
              admin: community.admin,
              memberCount: community.memberCount.toString(),
              active: community.active
            });
          }
        } catch (e) {
          // Community doesn't exist, break the loop
          break;
        }
      }

      return {
        success: true,
        communities: communities
      };
    } catch (error) {
      console.error('❌ Get communities error:', error);
      return { success: false, error: error.message, communities: [] };
    }
  }
}

// Contract deployment helper
export const deployDAO = async () => {
  try {
    const dao = new CivicSphereDAO();
    const result = await dao.deploy();
    
    if (result.success) {
      console.log('✅ DAO contract deployed at:', result.address);
      return dao;
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('❌ DAO deployment failed:', error);
    throw error;
  }
};

// Get existing DAO instance
export const getDAO = async (contractAddress) => {
  try {
    const provider = getProvider();
    const wallet = getWallet();
    
    const dao = new CivicSphereDAO(contractAddress);
    await dao.initialize(wallet || provider);
    
    return dao;
  } catch (error) {
    console.error('❌ Failed to get DAO instance:', error);
    throw error;
  }
};

// Mock contract address for development
export const MOCK_DAO_ADDRESS = '0x742d35Cc9b5C3D9d8b7f2c6Fd6B8b2fC6D7C8fE9';

export default CivicSphereDAO;
