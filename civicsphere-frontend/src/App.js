import React from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Web3Provider } from './contexts/Web3Context';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';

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
              

              
              {/* Protected Routes */}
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
              
              {/* Redirect root to login */}
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
          </Router>
        </Web3Provider>
      </AuthProvider>
    </ChakraProvider>
  );
}

export default App;