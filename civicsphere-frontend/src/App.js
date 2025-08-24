import React from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Web3Provider } from './contexts/Web3Context';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import MemberDashboard from './pages/MemberDashboard';
import SuperSaiyanDashboard from './pages/SuperSaiyanDashboard';

import Home from './pages/Home';
import Proposals from './pages/Proposals';
import Voting from './pages/Voting';
import Treasury from './pages/Treasury';
import Profile from './pages/Profile';
import CreateProposal from './pages/CreateProposal';
import theme from './theme';

function App() {
  return (
    <ChakraProvider theme={theme}>
      <AuthProvider>
        <Web3Provider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* New Admin & Member Dashboard Routes */}
              <Route 
                path="/admin-dashboard" 
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/member-dashboard" 
                element={
                  <ProtectedRoute>
                    <MemberDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/super-dashboard" 
                element={
                  <ProtectedRoute>
                    <SuperSaiyanDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Legacy Protected Routes - keeping for backward compatibility */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Home />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/proposals" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Proposals />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/voting" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Voting />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/treasury" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Treasury />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Profile />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/create-proposal" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <CreateProposal />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              
              {/* Redirect root to Super Saiyan dashboard for logged in users, login for others */}
              <Route path="/" element={<Navigate to="/super-dashboard" replace />} />
            </Routes>
          </Router>
        </Web3Provider>
      </AuthProvider>
    </ChakraProvider>
  );
}

export default App;