const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Decentralized imports
const { createHelia } = require('helia');
const { createOrbitDB } = require('@orbitdb/core');
const { ethers } = require('ethers');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'civicsphere-secret-key-change-in-production';

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Global variables for decentralized infrastructure
let helia;
let orbitdb;
let usersDb;
let communitiesDb;
let joinRequestsDb;
let proposalsDb;
let votesDb;

// In-memory cache for performance (still decentralized, just cached)
const cache = {
  users: new Map(),
  communities: new Map(),
  joinRequests: new Map(),
  proposals: new Map(),
  votes: new Map()
};

// Initialize Decentralized Infrastructure
async function initializeDecentralizedInfrastructure() {
  try {
    console.log('🚀 Initializing Decentralized CivicSphere Backend...');
    
    // Initialize Helia (IPFS)
    console.log('📡 Starting IPFS node (Helia)...');
    helia = await createHelia({
      libp2p: {
        addresses: {
          listen: ['/ip4/0.0.0.0/tcp/0']
        }
      }
    });
    console.log(`✅ IPFS node started with PeerID: ${helia.libp2p.peerId.toString()}`);

    // Initialize OrbitDB
    console.log('🛢️  Initializing OrbitDB...');
    orbitdb = await createOrbitDB({ ipfs: helia });

    // Create decentralized databases
    console.log('📊 Creating decentralized databases...');
    
    usersDb = await orbitdb.open('civicsphere-users-v2', {
      type: 'documents',
      AccessController: {
        type: 'orbitdb'
      }
    });

    communitiesDb = await orbitdb.open('civicsphere-communities-v2', {
      type: 'documents',
      AccessController: {
        type: 'orbitdb'
      }
    });

    joinRequestsDb = await orbitdb.open('civicsphere-join-requests-v2', {
      type: 'documents',
      AccessController: {
        type: 'orbitdb'
      }
    });

    proposalsDb = await orbitdb.open('civicsphere-proposals-v2', {
      type: 'documents',
      AccessController: {
        type: 'orbitdb'
      }
    });

    votesDb = await orbitdb.open('civicsphere-votes-v2', {
      type: 'documents',
      AccessController: {
        type: 'orbitdb'
      }
    });

    // Wait for databases to sync
    console.log('🔄 Syncing databases...');
    await Promise.all([
      usersDb.load(),
      communitiesDb.load(),
      joinRequestsDb.load(),
      proposalsDb.load(),
      votesDb.load()
    ]);

    // Load data into cache for performance
    await loadDataIntoCache();

    console.log('✅ Decentralized infrastructure initialized successfully!');
    console.log(`🌐 Users DB Address: ${usersDb.address}`);
    console.log(`🏘️  Communities DB Address: ${communitiesDb.address}`);
    console.log(`📝 Join Requests DB Address: ${joinRequestsDb.address}`);
    console.log(`📋 Proposals DB Address: ${proposalsDb.address}`);
    console.log(`🗳️  Votes DB Address: ${votesDb.address}`);
    
  } catch (error) {
    console.error('❌ Failed to initialize decentralized infrastructure:', error);
    process.exit(1);
  }
}

// Load data from OrbitDB into cache
async function loadDataIntoCache() {
  try {
    // Load users
    const users = usersDb.query(() => true);
    users.forEach(user => cache.users.set(user.id, user));

    // Load communities
    const communities = communitiesDb.query(() => true);
    communities.forEach(community => cache.communities.set(community.id, community));

    // Load join requests
    const joinRequests = joinRequestsDb.query(() => true);
    joinRequests.forEach(request => cache.joinRequests.set(request.id, request));

    // Load proposals
    const proposals = proposalsDb.query(() => true);
    proposals.forEach(proposal => cache.proposals.set(proposal.id, proposal));

    // Load votes
    const votes = votesDb.query(() => true);
    votes.forEach(vote => cache.votes.set(vote.id, vote));

    console.log(`📊 Loaded data into cache:`);
    console.log(`   Users: ${cache.users.size}`);
    console.log(`   Communities: ${cache.communities.size}`);
    console.log(`   Join Requests: ${cache.joinRequests.size}`);
    console.log(`   Proposals: ${cache.proposals.size}`);
    console.log(`   Votes: ${cache.votes.size}`);
  } catch (error) {
    console.error('Failed to load data into cache:', error);
  }
}

// Helper function to save to OrbitDB and update cache
async function saveToDecentralizedStorage(db, cacheMap, data, key = 'id') {
  try {
    const hash = await db.put(data);
    cacheMap.set(data[key], data);
    return { success: true, hash };
  } catch (error) {
    console.error('Failed to save to decentralized storage:', error);
    return { success: false, error: error.message };
  }
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  const isHealthy = helia && orbitdb && usersDb && communitiesDb;
  res.json({ 
    status: isHealthy ? 'OK' : 'DEGRADED', 
    message: 'Decentralized CivicSphere Backend v2.0',
    ipfs: helia ? 'Connected' : 'Disconnected',
    orbitdb: orbitdb ? 'Connected' : 'Disconnected',
    databases: {
      users: usersDb ? 'Ready' : 'Not Ready',
      communities: communitiesDb ? 'Ready' : 'Not Ready',
      joinRequests: joinRequestsDb ? 'Ready' : 'Not Ready',
      proposals: proposalsDb ? 'Ready' : 'Not Ready',
      votes: votesDb ? 'Ready' : 'Not Ready'
    },
    peerInfo: helia ? {
      peerId: helia.libp2p.peerId.toString(),
      addresses: helia.libp2p.getMultiaddrs().map(addr => addr.toString())
    } : null
  });
});

// ==================== AUTHENTICATION ROUTES ====================

// Register new user (Admin or Member)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, communityCode } = req.body;

    // Validation
    if (!name || !email || !password || !phone || !role) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Role must be either admin or member'
      });
    }

    if (role === 'member' && !communityCode) {
      return res.status(400).json({
        success: false,
        error: 'Community code is required for members'
      });
    }

    // Check if user already exists
    const existingUser = Array.from(cache.users.values()).find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // For members, verify community code exists
    let community = null;
    if (role === 'member') {
      community = Array.from(cache.communities.values()).find(c => c.inviteCode === communityCode);
      if (!community) {
        return res.status(400).json({
          success: false,
          error: 'Invalid community code'
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userId = uuidv4();
    const userData = {
      id: userId,
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      status: role === 'admin' ? 'approved' : 'pending',
      communityId: community ? community.id : null,
      communityName: community ? community.name : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save to decentralized storage
    const saveResult = await saveToDecentralizedStorage(usersDb, cache.users, userData);
    if (!saveResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save user to decentralized storage'
      });
    }

    // If member, create join request
    if (role === 'member') {
      const joinRequestId = uuidv4();
      const joinRequest = {
        id: joinRequestId,
        userId,
        userName: name,
        userEmail: email,
        userPhone: phone,
        communityId: community.id,
        communityName: community.name,
        adminId: community.adminId,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      await saveToDecentralizedStorage(joinRequestsDb, cache.joinRequests, joinRequest);

      return res.status(201).json({
        success: true,
        message: 'Registration successful. Your join request is pending admin approval.',
        user: {
          id: userId,
          name,
          email,
          role,
          status: 'pending',
          communityName: community.name
        }
      });
    }

    // For admin, create JWT token
    const token = jwt.sign(
      { 
        userId, 
        email, 
        role: 'admin', 
        status: 'approved' 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      token,
      user: {
        id: userId,
        name,
        email,
        role: 'admin',
        status: 'approved'
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed'
    });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and role are required'
      });
    }

    // Find user
    const user = Array.from(cache.users.values()).find(u => u.email === email && u.role === role);
    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials or role'
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if member account is approved
    if (user.role === 'member' && user.status !== 'approved') {
      let statusMessage = 'Your account is pending admin approval';
      if (user.status === 'rejected') {
        statusMessage = 'Your account has been rejected by the admin';
      }
      
      return res.status(403).json({
        success: false,
        error: statusMessage,
        status: user.status
      });
    }

    // Create JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role, 
        status: user.status,
        communityId: user.communityId 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        communityId: user.communityId,
        communityName: user.communityName
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

// ==================== COMMUNITY MANAGEMENT ROUTES ====================

// Create community (Admin only)
app.post('/api/communities', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, type } = req.body;

    if (!name || !description || !type) {
      return res.status(400).json({
        success: false,
        error: 'Name, description, and type are required'
      });
    }

    const communityId = uuidv4();
    const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    const communityData = {
      id: communityId,
      name,
      description,
      type,
      adminId: req.user.userId,
      inviteCode,
      memberCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const saveResult = await saveToDecentralizedStorage(communitiesDb, cache.communities, communityData);
    if (!saveResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save community to decentralized storage'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Community created successfully',
      community: communityData
    });

  } catch (error) {
    console.error('Community creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create community'
    });
  }
});

// Get communities created by admin
app.get('/api/communities/my', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const communities = Array.from(cache.communities.values()).filter(c => c.adminId === req.user.userId);
    
    res.json({
      success: true,
      communities
    });

  } catch (error) {
    console.error('Get communities error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch communities'
    });
  }
});

// Get join requests for admin's communities
app.get('/api/join-requests', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const adminCommunities = Array.from(cache.communities.values()).filter(c => c.adminId === req.user.userId);
    const communityIds = adminCommunities.map(c => c.id);
    
    const joinRequests = Array.from(cache.joinRequests.values()).filter(r => 
      communityIds.includes(r.communityId) && r.status === 'pending'
    );

    res.json({
      success: true,
      joinRequests
    });

  } catch (error) {
    console.error('Get join requests error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch join requests'
    });
  }
});

// Approve/Reject join request
app.put('/api/join-requests/:requestId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: 'Action must be approve or reject'
      });
    }

    // Find join request
    const joinRequest = cache.joinRequests.get(requestId);
    if (!joinRequest) {
      return res.status(404).json({
        success: false,
        error: 'Join request not found'
      });
    }

    // Verify admin owns this community
    const community = cache.communities.get(joinRequest.communityId);
    if (!community || community.adminId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Update join request status
    const updatedJoinRequest = {
      ...joinRequest,
      status: action === 'approve' ? 'approved' : 'rejected',
      updatedAt: new Date().toISOString()
    };
    await saveToDecentralizedStorage(joinRequestsDb, cache.joinRequests, updatedJoinRequest);

    // Update user status
    const user = cache.users.get(joinRequest.userId);
    if (user) {
      const updatedUser = {
        ...user,
        status: action === 'approve' ? 'approved' : 'rejected',
        updatedAt: new Date().toISOString()
      };
      await saveToDecentralizedStorage(usersDb, cache.users, updatedUser);

      // If approved, increment community member count
      if (action === 'approve') {
        const updatedCommunity = {
          ...community,
          memberCount: (community.memberCount || 0) + 1,
          updatedAt: new Date().toISOString()
        };
        await saveToDecentralizedStorage(communitiesDb, cache.communities, updatedCommunity);
      }
    }

    res.json({
      success: true,
      message: `Join request ${action}d successfully`
    });

  } catch (error) {
    console.error('Join request update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update join request'
    });
  }
});

// ==================== PROPOSALS ROUTES ====================

// Create proposal (Admin only)
app.post('/api/proposals', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, options, communityId, endDate } = req.body;

    if (!title || !description || !options || !communityId || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    // Verify admin owns the community
    const community = cache.communities.get(communityId);
    if (!community || community.adminId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied or community not found'
      });
    }

    const proposalId = uuidv4();
    const proposalData = {
      id: proposalId,
      title,
      description,
      options,
      communityId,
      adminId: req.user.userId,
      status: 'active',
      endDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      voteCount: 0
    };

    const saveResult = await saveToDecentralizedStorage(proposalsDb, cache.proposals, proposalData);
    if (!saveResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save proposal to decentralized storage'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Proposal created successfully',
      proposal: proposalData
    });

  } catch (error) {
    console.error('Proposal creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create proposal'
    });
  }
});

// Get proposals for community
app.get('/api/proposals/:communityId', authenticateToken, async (req, res) => {
  try {
    const { communityId } = req.params;

    // Verify user has access to this community
    if (req.user.role === 'member' && req.user.communityId !== communityId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const proposals = Array.from(cache.proposals.values()).filter(p => p.communityId === communityId);
    
    res.json({
      success: true,
      proposals
    });

  } catch (error) {
    console.error('Get proposals error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch proposals'
    });
  }
});

// Vote on proposal (Members only)
app.post('/api/proposals/:proposalId/vote', authenticateToken, async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { option } = req.body;

    if (!option) {
      return res.status(400).json({
        success: false,
        error: 'Vote option is required'
      });
    }

    // Find proposal
    const proposal = cache.proposals.get(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: 'Proposal not found'
      });
    }

    // Check if user has access to this community
    if (req.user.role === 'member' && req.user.communityId !== proposal.communityId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Check if user already voted
    const existingVote = Array.from(cache.votes.values()).find(v => 
      v.proposalId === proposalId && v.userId === req.user.userId
    );
    if (existingVote) {
      return res.status(400).json({
        success: false,
        error: 'You have already voted on this proposal'
      });
    }

    // Create vote
    const voteId = uuidv4();
    const voteData = {
      id: voteId,
      proposalId,
      userId: req.user.userId,
      communityId: proposal.communityId,
      option,
      createdAt: new Date().toISOString()
    };

    await saveToDecentralizedStorage(votesDb, cache.votes, voteData);

    // Update proposal vote count
    const updatedProposal = {
      ...proposal,
      voteCount: (proposal.voteCount || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    await saveToDecentralizedStorage(proposalsDb, cache.proposals, updatedProposal);

    res.json({
      success: true,
      message: 'Vote cast successfully'
    });

  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cast vote'
    });
  }
});

// ==================== USER PROFILE ROUTES ====================

// Get user profile
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = cache.users.get(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const { password, ...userProfile } = user;

    res.json({
      success: true,
      user: userProfile
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

// ==================== DECENTRALIZED NETWORK ROUTES ====================

// Get network status
app.get('/api/network/status', (req, res) => {
  try {
    const networkStatus = {
      ipfs: {
        peerId: helia ? helia.libp2p.peerId.toString() : null,
        connected: !!helia,
        addresses: helia ? helia.libp2p.getMultiaddrs().map(addr => addr.toString()) : []
      },
      orbitdb: {
        connected: !!orbitdb,
        databases: {
          users: usersDb ? usersDb.address : null,
          communities: communitiesDb ? communitiesDb.address : null,
          joinRequests: joinRequestsDb ? joinRequestsDb.address : null,
          proposals: proposalsDb ? proposalsDb.address : null,
          votes: votesDb ? votesDb.address : null
        }
      },
      cache: {
        users: cache.users.size,
        communities: cache.communities.size,
        joinRequests: cache.joinRequests.size,
        proposals: cache.proposals.size,
        votes: cache.votes.size
      }
    };

    res.json({
      success: true,
      network: networkStatus
    });

  } catch (error) {
    console.error('Network status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get network status'
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  try {
    if (orbitdb) {
      console.log('📊 Closing OrbitDB databases...');
      await Promise.all([
        usersDb?.close(),
        communitiesDb?.close(),
        joinRequestsDb?.close(),
        proposalsDb?.close(),
        votesDb?.close()
      ]);
    }
    
    if (helia) {
      console.log('📡 Stopping IPFS node...');
      await helia.stop();
    }
    
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Initialize decentralized infrastructure and start server
initializeDecentralizedInfrastructure().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Decentralized CivicSphere Backend v2.0 running on port ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📡 IPFS PeerID: ${helia.libp2p.peerId.toString()}`);
    console.log(`🛢️  OrbitDB initialized with ${Object.keys(orbitdb.databases || {}).length} databases`);
    console.log(`\n🔗 Endpoints:`);
    console.log(`   Health Check: http://localhost:${PORT}/api/health`);
    console.log(`   Network Status: http://localhost:${PORT}/api/network/status`);
    console.log(`\n✨ Ready for decentralized governance!`);
  });
}).catch(error => {
  console.error('❌ Failed to start decentralized server:', error);
  process.exit(1);
});

module.exports = app;
