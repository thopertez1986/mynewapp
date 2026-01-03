import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { supabase } from '../lib/supabaseClient';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [supabaseSession, setSupabaseSession] = useState(null);

  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.login(credentials);
      
      // Store token and user data
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setUser(response.user);
      
      return { success: true, user: response.user };
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Google sign-in failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      await authAPI.register(userData);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    // Logout from Supabase if logged in with Google
    if (supabaseSession) {
      await supabase.auth.signOut();
    }
    
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('supabase_session');
    setUser(null);
    setSupabaseSession(null);
    setError(null);
  };

  const checkAuth = async () => {
    try {
      // Check for Supabase session first (Google login)
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setSupabaseSession(session);
        // Convert Supabase user to our user format
        const googleUser = {
          id: session.user.id,
          username: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email,
          role: 'user',
          provider: 'google',
        };
        localStorage.setItem('user', JSON.stringify(googleUser));
        localStorage.setItem('supabase_session', JSON.stringify(session));
        setUser(googleUser);
        setLoading(false);
        return;
      }
      
      // Fall back to regular JWT auth
      const token = localStorage.getItem('access_token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        setUser(JSON.parse(userData));
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();

    // Listen for Supabase auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setSupabaseSession(session);
        const googleUser = {
          id: session.user.id,
          username: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email,
          role: 'user',
          provider: 'google',
        };
        localStorage.setItem('user', JSON.stringify(googleUser));
        localStorage.setItem('supabase_session', JSON.stringify(session));
        setUser(googleUser);
      } else if (event === 'SIGNED_OUT') {
        setSupabaseSession(null);
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('supabase_session');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    user,
    loading,
    error,
    login,
    loginWithGoogle,
    register,
    logout,
    isAuthenticated: !!user,
    supabaseSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};