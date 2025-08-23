// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDyjaRALX2Ujl2b8hvl8iJjEFF5RbQYIaM",
  authDomain: "civicsphere-c755d.firebaseapp.com",
  projectId: "civicsphere-c755d",
  storageBucket: "civicsphere-c755d.firebasestorage.app",
  messagingSenderId: "848966616395",
  appId: "1:848966616395:web:21995d43cd3062991754ce",
  measurementId: "G-JWQS9726YS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;