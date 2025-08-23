import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase/config';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';

const AuthContext = createContext();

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

  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        const userData = {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
          createdAt: firebaseUser.metadata.creationTime,
          lastSignIn: firebaseUser.metadata.lastSignInTime,
          provider: firebaseUser.providerData[0]?.providerId || 'password'
        };
        
        setUser(userData);
        setIsAuthenticated(true);
        
        // Save to localStorage for persistence
        localStorage.setItem('civicsphere_user', JSON.stringify(userData));
        localStorage.setItem('civicsphere_auth', 'true');
      } else {
        // User is signed out
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('civicsphere_user');
        localStorage.removeItem('civicsphere_auth');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Email/Password Login
  const login = async (credentials) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        credentials.email, 
        credentials.password
      );
      
      return { success: true, user: userCredential.user };
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'No account found with this email';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Incorrect password';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later';
          break;
        case 'auth/invalid-credential':
          errorMessage = 'Invalid email or password';
          break;
        default:
          errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Google Sign In
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { success: true, user: result.user };
    } catch (error) {
      console.error('Google sign in error:', error);
      let errorMessage = 'Google sign in failed';
      
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          errorMessage = 'Sign in was cancelled';
          break;
        case 'auth/popup-blocked':
          errorMessage = 'Popup was blocked by browser';
          break;
        case 'auth/account-exists-with-different-credential':
          errorMessage = 'Account exists with different sign-in method';
          break;
        default:
          errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Email/Password Signup
  const signup = async (userData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      // Update user profile with additional information
      await updateProfile(userCredential.user, {
        displayName: userData.name
      });

      // Store additional user data in localStorage (in production, use Firestore)
      const additionalData = {
        phone: userData.phone,
        address: userData.address,
        city: userData.city,
        state: userData.state,
        pincode: userData.pincode,
        communityType: userData.communityType,
        organizationName: userData.organizationName,
        role: userData.role
      };
      
      localStorage.setItem(`civicsphere_profile_${userCredential.user.uid}`, JSON.stringify(additionalData));

      return { success: true, user: userCredential.user };
    } catch (error) {
      console.error('Signup error:', error);
      let errorMessage = 'Account creation failed';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'An account with this email already exists';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password should be at least 6 characters';
          break;
        default:
          errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      // Clear additional data
      if (user?.id) {
        localStorage.removeItem(`civicsphere_profile_${user.id}`);
      }
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  };

  // Get user profile data
  const getUserProfile = () => {
    if (!user?.id) return null;
    const profileData = localStorage.getItem(`civicsphere_profile_${user.id}`);
    return profileData ? JSON.parse(profileData) : null;
  };

  // Update user profile
  const updateUser = async (userData) => {
    try {
      if (auth.currentUser) {
        // Update Firebase profile
        if (userData.name && userData.name !== user.name) {
          await updateProfile(auth.currentUser, {
            displayName: userData.name
          });
        }

        // Update additional profile data
        const currentProfile = getUserProfile() || {};
        const updatedProfile = { ...currentProfile, ...userData };
        localStorage.setItem(`civicsphere_profile_${user.id}`, JSON.stringify(updatedProfile));
        
        return { success: true };
      }
      return { success: false, error: 'No authenticated user' };
    } catch (error) {
      console.error('Update user error:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    signInWithGoogle,
    signup,
    logout,
    updateUser,
    getUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};