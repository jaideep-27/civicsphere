import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// API base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Configure axios defaults
axios.defaults.baseURL = API_BASE_URL;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing token on mount
  useEffect(() => {
    const initializeAuth = () => {
      const token = localStorage.getItem('civicsphere_token');
      const userData = localStorage.getItem('civicsphere_user');
      
      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          setIsAuthenticated(true);
          // Set axios default authorization header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          // Clear invalid data
          localStorage.removeItem('civicsphere_token');
          localStorage.removeItem('civicsphere_user');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      const response = await axios.post('/auth/login', credentials);
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        // Store token and user data
        localStorage.setItem('civicsphere_token', token);
        localStorage.setItem('civicsphere_user', JSON.stringify(user));
        
        // Set axios default authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(user);
        setIsAuthenticated(true);
        
        return { success: true, user };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.status === 403) {
        return { 
          success: false, 
          error: error.response.data.error,
          status: error.response.data.status 
        };
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const response = await axios.post('/auth/register', userData);
      
      if (response.data.success) {
        // For admin users, automatically login
        if (response.data.token) {
          const { token, user } = response.data;
          
          localStorage.setItem('civicsphere_token', token);
          localStorage.setItem('civicsphere_user', JSON.stringify(user));
          
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          setUser(user);
          setIsAuthenticated(true);
        }
        
        return { 
          success: true, 
          message: response.data.message,
          user: response.data.user,
          needsApproval: !response.data.token 
        };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Registration error:', error);
      let errorMessage = 'Registration failed';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Clear stored data
      localStorage.removeItem('civicsphere_token');
      localStorage.removeItem('civicsphere_user');
      
      // Remove authorization header
      delete axios.defaults.headers.common['Authorization'];
      
      setUser(null);
      setIsAuthenticated(false);
      
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  };

  // Get user profile
  const getUserProfile = async () => {
    try {
      const response = await axios.get('/profile');
      
      if (response.data.success) {
        const updatedUser = response.data.user;
        localStorage.setItem('civicsphere_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true, user: updatedUser };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Get profile error:', error);
      return { success: false, error: error.message };
    }
  };

  // Create community (Admin only)
  const createCommunity = async (communityData) => {
    try {
      const response = await axios.post('/communities', communityData);
      
      if (response.data.success) {
        return { 
          success: true, 
          community: response.data.community,
          message: response.data.message 
        };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Create community error:', error);
      let errorMessage = 'Failed to create community';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Get admin's communities
  const getAdminCommunities = async () => {
    try {
      const response = await axios.get('/communities/my');
      
      if (response.data.success) {
        return { success: true, communities: response.data.communities };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Get communities error:', error);
      return { success: false, error: error.message };
    }
  };

  // Get join requests (Admin only)
  const getJoinRequests = async () => {
    try {
      const response = await axios.get('/join-requests');
      
      if (response.data.success) {
        return { success: true, joinRequests: response.data.joinRequests };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Get join requests error:', error);
      return { success: false, error: error.message };
    }
  };

  // Approve/Reject join request (Admin only)
  const updateJoinRequest = async (requestId, action) => {
    try {
      const response = await axios.put(`/join-requests/${requestId}`, { action });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Update join request error:', error);
      return { success: false, error: error.message };
    }
  };

  // Create proposal (Admin only)
  const createProposal = async (proposalData) => {
    try {
      const response = await axios.post('/proposals', proposalData);
      
      if (response.data.success) {
        return { 
          success: true, 
          proposal: response.data.proposal,
          message: response.data.message 
        };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Create proposal error:', error);
      return { success: false, error: error.message };
    }
  };

  // Get proposals for community
  const getProposals = async (communityId) => {
    try {
      const response = await axios.get(`/proposals/${communityId}`);
      
      if (response.data.success) {
        return { success: true, proposals: response.data.proposals };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Get proposals error:', error);
      return { success: false, error: error.message };
    }
  };

  // Vote on proposal (Members)
  const voteOnProposal = async (proposalId, option) => {
    try {
      const response = await axios.post(`/proposals/${proposalId}/vote`, { option });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      }
      
      return { success: false, error: response.data.error };
    } catch (error) {
      console.error('Vote error:', error);
      return { success: false, error: error.message };
    }
  };

  // Legacy Google Sign In (kept for compatibility, shows coming soon message)
  const signInWithGoogle = async () => {
    return { 
      success: false, 
      error: 'Google Sign In is coming soon. Please use email/password authentication.' 
    };
  };

  // Legacy signup function (maps to register)
  const signup = async (userData) => {
    return await register(userData);
  };

  // Legacy updateUser function
  const updateUser = async (userData) => {
    // This would need to be implemented in the backend
    return { success: false, error: 'Profile update feature coming soon' };
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    signup, // Legacy compatibility
    signInWithGoogle, // Legacy compatibility
    logout,
    updateUser, // Legacy compatibility
    getUserProfile,
    createCommunity,
    getAdminCommunities,
    getJoinRequests,
    updateJoinRequest,
    createProposal,
    getProposals,
    voteOnProposal
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};