const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs-extra');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'civicsphere-secret-key-change-in-production';

// Database file paths
const DB_DIR = path.join(__dirname, 'data');
const USERS_DB = path.join(DB_DIR, 'users.json');
const COMMUNITIES_DB = path.join(DB_DIR, 'communities.json');
const JOIN_REQUESTS_DB = path.join(DB_DIR, 'joinRequests.json');
const PROPOSALS_DB = path.join(DB_DIR, 'proposals.json');
const VOTES_DB = path.join(DB_DIR, 'votes.json');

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

// Database helper functions
const initializeDatabase = async () => {
  try {
    await fs.ensureDir(DB_DIR);
    
    // Initialize database files if they don't exist
    const dbFiles = [USERS_DB, COMMUNITIES_DB, JOIN_REQUESTS_DB, PROPOSALS_DB, VOTES_DB];
    
    for (const file of dbFiles) {
      if (!await fs.pathExists(file)) {
        await fs.writeJson(file, []);
      }
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
};

const readDb = async (filePath) => {
  try {
    return await fs.readJson(filePath);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return [];
  }
};

const writeDb = async (filePath, data) => {
  try {
    await fs.writeJson(filePath, data, { spaces: 2 });
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    throw error;
  }
};

const findInDb = (data, query) => {
  return data.filter(item => {
    return Object.keys(query).every(key => item[key] === query[key]);
  });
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
    message: 'CivicSphere Backend API v2.0',
    database: 'JSON Files'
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
    const users = await readDb(USERS_DB);
    const existingUser = findInDb(users, { email });
    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // For members, verify community code exists
    let community = null;
    if (role === 'member') {
      const communities = await readDb(COMMUNITIES_DB);
      const matchingCommunities = findInDb(communities, { inviteCode: communityCode });
      if (matchingCommunities.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid community code'
        });
      }
      community = matchingCommunities[0];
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

    users.push(userData);
    await writeDb(USERS_DB, users);

    // If member, create join request
    if (role === 'member') {
      const joinRequests = await readDb(JOIN_REQUESTS_DB);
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

      joinRequests.push(joinRequest);
      await writeDb(JOIN_REQUESTS_DB, joinRequests);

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
    const users = await readDb(USERS_DB);
    const matchingUsers = findInDb(users, { email, role });
    if (matchingUsers.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials or role'
      });
    }

    const user = matchingUsers[0];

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
        communityName: user.communityName,
        createdAt: user.createdAt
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

    const communities = await readDb(COMMUNITIES_DB);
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

    communities.push(communityData);
    await writeDb(COMMUNITIES_DB, communities);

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
    const communities = await readDb(COMMUNITIES_DB);
    const adminCommunities = findInDb(communities, { adminId: req.user.userId });
    
    res.json({
      success: true,
      communities: adminCommunities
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
    const communities = await readDb(COMMUNITIES_DB);
    const joinRequests = await readDb(JOIN_REQUESTS_DB);
    
    const adminCommunities = findInDb(communities, { adminId: req.user.userId });
    const communityIds = adminCommunities.map(c => c.id);
    
    const adminJoinRequests = joinRequests.filter(request => 
      communityIds.includes(request.communityId) && request.status === 'pending'
    );

    res.json({
      success: true,
      joinRequests: adminJoinRequests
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
    const joinRequests = await readDb(JOIN_REQUESTS_DB);
    const requestIndex = joinRequests.findIndex(r => r.id === requestId);
    
    if (requestIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Join request not found'
      });
    }

    const joinRequest = joinRequests[requestIndex];

    // Verify admin owns this community
    const communities = await readDb(COMMUNITIES_DB);
    const ownedCommunity = communities.find(c => 
      c.id === joinRequest.communityId && c.adminId === req.user.userId
    );
    
    if (!ownedCommunity) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Update join request status
    joinRequests[requestIndex] = {
      ...joinRequest,
      status: action === 'approve' ? 'approved' : 'rejected',
      updatedAt: new Date().toISOString()
    };
    await writeDb(JOIN_REQUESTS_DB, joinRequests);

    // Update user status
    const users = await readDb(USERS_DB);
    const userIndex = users.findIndex(u => u.id === joinRequest.userId);
    
    if (userIndex !== -1) {
      users[userIndex] = {
        ...users[userIndex],
        status: action === 'approve' ? 'approved' : 'rejected',
        updatedAt: new Date().toISOString()
      };
      await writeDb(USERS_DB, users);

      // If approved, increment community member count
      if (action === 'approve') {
        const communityIndex = communities.findIndex(c => c.id === joinRequest.communityId);
        if (communityIndex !== -1) {
          communities[communityIndex] = {
            ...communities[communityIndex],
            memberCount: (communities[communityIndex].memberCount || 0) + 1,
            updatedAt: new Date().toISOString()
          };
          await writeDb(COMMUNITIES_DB, communities);
        }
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
    const communities = await readDb(COMMUNITIES_DB);
    const ownedCommunity = communities.find(c => 
      c.id === communityId && c.adminId === req.user.userId
    );
    
    if (!ownedCommunity) {
      return res.status(403).json({
        success: false,
        error: 'Access denied or community not found'
      });
    }

    const proposals = await readDb(PROPOSALS_DB);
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

    proposals.push(proposalData);
    await writeDb(PROPOSALS_DB, proposals);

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

    const proposals = await readDb(PROPOSALS_DB);
    const communityProposals = findInDb(proposals, { communityId });
    
    res.json({
      success: true,
      proposals: communityProposals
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
    const proposals = await readDb(PROPOSALS_DB);
    const proposal = proposals.find(p => p.id === proposalId);
    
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
    const votes = await readDb(VOTES_DB);
    const existingVote = votes.find(v => 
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

    votes.push(voteData);
    await writeDb(VOTES_DB, votes);

    // Update proposal vote count
    const proposalIndex = proposals.findIndex(p => p.id === proposalId);
    if (proposalIndex !== -1) {
      proposals[proposalIndex] = {
        ...proposals[proposalIndex],
        voteCount: (proposals[proposalIndex].voteCount || 0) + 1,
        updatedAt: new Date().toISOString()
      };
      await writeDb(PROPOSALS_DB, proposals);
    }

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
    const users = await readDb(USERS_DB);
    const user = users.find(u => u.id === req.user.userId);
    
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

// Initialize database and start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`CivicSphere Backend v2.0 running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Database: JSON Files in ${DB_DIR}`);
  });
}).catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;