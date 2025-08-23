const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// DigiLocker Configuration
const DIGILOCKER_CONFIG = {
  clientId: process.env.DIGILOCKER_CLIENT_ID,
  clientSecret: process.env.DIGILOCKER_CLIENT_SECRET,
  redirectUri: process.env.DIGILOCKER_REDIRECT_URI,
  tokenUrl: process.env.NODE_ENV === 'production' 
    ? 'https://api.digitallocker.gov.in/public/oauth2/1/token'
    : 'https://api.digitallocker.gov.in/sandbox/oauth2/1/token',
  profileUrl: process.env.NODE_ENV === 'production'
    ? 'https://api.digitallocker.gov.in/public/oauth2/1/profile'
    : 'https://api.digitallocker.gov.in/sandbox/oauth2/1/profile'
};

// In-memory storage for demo (use database in production)
const userTokens = new Map();
const userProfiles = new Map();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CivicSphere Backend API' });
});

// Step 1: Exchange authorization code for access token
app.post('/api/digilocker/token', async (req, res) => {
  try {
    const { code, userId } = req.body;

    if (!code || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Missing authorization code or user ID'
      });
    }

    // Prepare token exchange request
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: DIGILOCKER_CONFIG.redirectUri,
      client_id: DIGILOCKER_CONFIG.clientId,
      client_secret: DIGILOCKER_CONFIG.clientSecret
    });

    // Exchange code for access token
    const tokenResponse = await axios.post(
      DIGILOCKER_CONFIG.tokenUrl,
      tokenParams,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      }
    );

    const tokenData = tokenResponse.data;

    if (tokenData.access_token) {
      // Store token securely (use encrypted database in production)
      userTokens.set(userId, {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: Date.now() + (tokenData.expires_in * 1000),
        scope: tokenData.scope
      });

      // Fetch user profile immediately
      const profileData = await fetchUserProfile(tokenData.access_token);
      
      if (profileData) {
        userProfiles.set(userId, profileData);
        
        res.json({
          success: true,
          message: 'Token exchange successful',
          profile: profileData
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to fetch user profile'
        });
      }
    } else {
      res.status(400).json({
        success: false,
        error: 'Invalid authorization code'
      });
    }
  } catch (error) {
    console.error('DigiLocker token exchange error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: 'Token exchange failed',
      details: error.response?.data?.error_description || error.message
    });
  }
});

// Step 2: Fetch user profile from DigiLocker
async function fetchUserProfile(accessToken) {
  try {
    const profileResponse = await axios.get(DIGILOCKER_CONFIG.profileUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });

    const profile = profileResponse.data;
    
    // Transform DigiLocker profile to our format
    return {
      name: profile.name,
      dob: profile.dob,
      gender: profile.gender,
      aadhaar_reference: profile.aadhaar_reference, // Masked/reference only
      address: {
        house: profile.address?.house,
        street: profile.address?.street,
        landmark: profile.address?.landmark,
        locality: profile.address?.locality,
        vtc: profile.address?.vtc,
        district: profile.address?.district,
        state: profile.address?.state,
        pincode: profile.address?.pincode
      },
      verified_at: new Date().toISOString(),
      verification_source: 'DigiLocker'
    };
  } catch (error) {
    console.error('Profile fetch error:', error.response?.data || error.message);
    return null;
  }
}

// Get user profile endpoint
app.get('/api/digilocker/profile/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const profile = userProfiles.get(userId);
    
    if (profile) {
      res.json({
        success: true,
        profile: profile
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve profile'
    });
  }
});

// Verify user's DigiLocker status
app.get('/api/digilocker/verify/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const token = userTokens.get(userId);
    const profile = userProfiles.get(userId);
    
    const isVerified = token && profile && token.expiresAt > Date.now();
    
    res.json({
      success: true,
      verified: isVerified,
      profile: isVerified ? profile : null,
      expires_at: token?.expiresAt
    });
  } catch (error) {
    console.error('Verification check error:', error);
    res.status(500).json({
      success: false,
      error: 'Verification check failed'
    });
  }
});

// Refresh access token
app.post('/api/digilocker/refresh/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const tokenData = userTokens.get(userId);
    
    if (!tokenData || !tokenData.refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'No refresh token available'
      });
    }

    const refreshParams = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: tokenData.refreshToken,
      client_id: DIGILOCKER_CONFIG.clientId,
      client_secret: DIGILOCKER_CONFIG.clientSecret
    });

    const refreshResponse = await axios.post(
      DIGILOCKER_CONFIG.tokenUrl,
      refreshParams,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      }
    );

    const newTokenData = refreshResponse.data;

    if (newTokenData.access_token) {
      userTokens.set(userId, {
        accessToken: newTokenData.access_token,
        refreshToken: newTokenData.refresh_token || tokenData.refreshToken,
        expiresAt: Date.now() + (newTokenData.expires_in * 1000),
        scope: newTokenData.scope
      });

      res.json({
        success: true,
        message: 'Token refreshed successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Token refresh failed'
      });
    }
  } catch (error) {
    console.error('Token refresh error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: 'Token refresh failed'
    });
  }
});

// Revoke DigiLocker access
app.post('/api/digilocker/revoke/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    // Remove stored tokens and profile
    userTokens.delete(userId);
    userProfiles.delete(userId);
    
    res.json({
      success: true,
      message: 'DigiLocker access revoked'
    });
  } catch (error) {
    console.error('Revoke access error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to revoke access'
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

app.listen(PORT, () => {
  console.log(`CivicSphere Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`DigiLocker Client ID: ${DIGILOCKER_CONFIG.clientId ? 'Configured' : 'Missing'}`);
});

module.exports = app;