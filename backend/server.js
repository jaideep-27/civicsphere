import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'civicsphere-secret-key-change-in-production';
const AVALANCHE_RPC_URL = process.env.AVALANCHE_RPC_URL || 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc';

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

// Lightweight JSON-RPC proxy to Avalanche node (helps avoid CORS and isolates secrets)
app.post('/api/rpc', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ success: false, error: 'Invalid JSON-RPC payload' });
    }
    const { data } = await axios.post(AVALANCHE_RPC_URL, req.body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });
    res.json(data);
  } catch (error) {
    const status = error.response?.status || 502;
    const message = error.response?.data || { error: error.message };
    res.status(status).json(message);
  }
});

// Simple file-based storage (for demo purposes - will be replaced with proper decentralized storage)
const DATA_DIR = './data';
const ensureDataDir = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    // Directory already exists
  }
};

// In-memory cache for performance
const cache = {
  users: new Map(),
  communities: new Map(),
  joinRequests: new Map(),
  proposals: new Map(),
  votes: new Map()
};

// Load data from files into cache
const loadData = async () => {
  try {
    const files = ['users', 'communities', 'joinRequests', 'proposals', 'votes'];
    
    for (const file of files) {
      try {
        const filePath = path.join(DATA_DIR, `${file}.json`);
        const data = await fs.readFile(filePath, 'utf-8');
        const items = JSON.parse(data);
        
        items.forEach(item => {
          cache[file].set(item.id, item);
        });
      } catch (error) {
        // File doesn't exist yet, start with empty cache
        console.log(`${file}.json not found, starting with empty data`);
      }
    }

    console.log(`📊 Loaded data into cache:`);
    console.log(`   Users: ${cache.users.size}`);
    console.log(`   Communities: ${cache.communities.size}`);
    console.log(`   Join Requests: ${cache.joinRequests.size}`);
    console.log(`   Proposals: ${cache.proposals.size}`);
    console.log(`   Votes: ${cache.votes.size}`);
    
  } catch (error) {
    console.error('Failed to load data:', error);
  }
};

// Save data to files
const saveData = async (type) => {
  try {
    const filePath = path.join(DATA_DIR, `${type}.json`);
    const data = Array.from(cache[type].values());
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Failed to save ${type} data:`, error);
  }
};

// Helper function to save to storage and update cache
const saveToStorage = async (cacheMap, type, data, key = 'id') => {
  try {
    cacheMap.set(data[key], data);
    await saveData(type);
    return { success: true };
  } catch (error) {
    console.error('Failed to save to storage:', error);
    return { success: false, error: error.message };
  }
};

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
  res.json({ 
    status: 'OK', 
    message: 'CivicSphere Backend v2.0 - Decentralized Ready',
    storage: 'File-based (transitioning to decentralized)',
    cache: {
      users: cache.users.size,
      communities: cache.communities.size,
      joinRequests: cache.joinRequests.size,
      proposals: cache.proposals.size,
      votes: cache.votes.size
    }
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

    // Save to storage
    const saveResult = await saveToStorage(cache.users, 'users', userData);
    if (!saveResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save user'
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

      await saveToStorage(cache.joinRequests, 'joinRequests', joinRequest);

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

// Get all communities (public access for demo)
app.get('/api/communities', async (req, res) => {
  try {
    const communities = Array.from(cache.communities.values());
    
    res.json({
      success: true,
      communities: communities
    });
  } catch (error) {
    console.error('❌ Failed to fetch communities:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch communities'
    });
  }
});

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

    const saveResult = await saveToStorage(cache.communities, 'communities', communityData);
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
    await saveToStorage(cache.joinRequests, 'joinRequests', updatedJoinRequest);

    // Update user status
    const user = cache.users.get(joinRequest.userId);
    if (user) {
      const updatedUser = {
        ...user,
        status: action === 'approve' ? 'approved' : 'rejected',
        updatedAt: new Date().toISOString()
      };
      await saveToStorage(cache.users, 'users', updatedUser);

      // If approved, increment community member count
      if (action === 'approve') {
        const updatedCommunity = {
          ...community,
          memberCount: (community.memberCount || 0) + 1,
          updatedAt: new Date().toISOString()
        };
        await saveToStorage(cache.communities, 'communities', updatedCommunity);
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

// Get all proposals (public access for demo)
app.get('/api/proposals', async (req, res) => {
  try {
    const proposals = Array.from(cache.proposals.values());
    
    // Sort by creation date (newest first)
    proposals.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({
      success: true,
      proposals: proposals
    });
  } catch (error) {
    console.error('❌ Failed to fetch proposals:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch proposals'
    });
  }
});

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

    const saveResult = await saveToStorage(cache.proposals, 'proposals', proposalData);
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

    await saveToStorage(cache.votes, 'votes', voteData);

    // Update proposal vote count
    const updatedProposal = {
      ...proposal,
      voteCount: (proposal.voteCount || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    await saveToStorage(cache.proposals, 'proposals', updatedProposal);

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

// Initialize and start server
const startServer = async () => {
  try {
    console.log('� Initializing CivicSphere Backend v2.0...');
    
    await ensureDataDir();
    await loadData();
    
    app.listen(PORT, () => {
      console.log(`\n✅ CivicSphere Backend v2.0 running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`� Storage: File-based (decentralized upgrade in progress)`);
      console.log(`\n🔗 Endpoints:`);
      console.log(`   Health Check: http://localhost:${PORT}/api/health`);
      console.log(`   API Base: http://localhost:${PORT}/api`);
      console.log(`\n✨ Ready for decentralized governance!`);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
