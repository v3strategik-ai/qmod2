import React, { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

// Components
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import LoadingScreen from "./components/LoadingScreen";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      // Check if we have session_id in URL fragment (from Google OAuth redirect)
      const fragment = window.location.hash;
      const sessionIdMatch = fragment.match(/session_id=([^&]*)/);
      
      if (sessionIdMatch) {
        setAuthenticating(true);
        const sessionId = sessionIdMatch[1];
        
        try {
          // Clear the URL fragment first
          window.history.replaceState({}, document.title, window.location.pathname);
          
          // Exchange session_id for user data and session token
          const response = await axios.post(`${API}/auth/session`, {}, {
            headers: { 'X-Session-ID': sessionId },
            withCredentials: true
          });
          
          setUser(response.data.user);
          toast.success(`Welcome back, ${response.data.user.name}!`);
          
        } catch (error) {
          console.error('Authentication error:', error);
          toast.error('Authentication failed. Please try again.');
        } finally {
          setAuthenticating(false);
          setLoading(false);
        }
        return;
      }
      
      // Check for existing session
      try {
        const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
        setUser(response.data);
      } catch (error) {
        // No existing session, user needs to login
        console.log('No active session');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const handleLogin = () => {
    const redirectUrl = `${window.location.origin}/dashboard`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  if (loading || authenticating) {
    return <LoadingScreen message={authenticating ? "Authenticating..." : "Loading..."} />;
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route 
            path="/" 
            element={
              user ? <Navigate to="/dashboard" replace /> : <LandingPage onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" replace />
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
};

export default App;