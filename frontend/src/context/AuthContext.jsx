import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

const AuthContext = createContext(null);

export const ROLE_DASHBOARD_MAP = {
  donor: '/dashboard/donor',
  receiver: '/dashboard/receiver',
  organization: '/dashboard/organization',
  admin: '/dashboard/admin',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token =
      localStorage.getItem('bdp_token') || sessionStorage.getItem('bdp_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      localStorage.removeItem('bdp_token');
      sessionStorage.removeItem('bdp_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const persistSession = (token, userData, profileData = null, remember = true) => {
    if (remember) {
      localStorage.setItem('bdp_token', token);
      sessionStorage.removeItem('bdp_token');
    } else {
      sessionStorage.setItem('bdp_token', token);
      localStorage.removeItem('bdp_token');
    }
    setUser(userData);
    setProfile(profileData);
  };

  const login = async (email, password, remember = true) => {
    if (isSupabaseConfigured && supabase) {
      // Optional Supabase Auth sign-in when configured in .env
      await supabase.auth.signInWithPassword({ email, password }).catch(() => null);
    }
    const { data } = await api.post('/auth/login', { email, password });
    persistSession(data.token, data.user, null, remember);
    const me = await api.get('/auth/me');
    setProfile(me.data.profile);
    return data.user;
  };

  const registerDonor = async (payload) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signUp({ email: payload.email, password: payload.password }).catch(() => null);
    }
    const { data } = await api.post('/auth/register/donor', payload);
    persistSession(data.token, data.user, data.profile, true);
    return data.user;
  };

  const registerReceiver = async (payload) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signUp({ email: payload.email, password: payload.password }).catch(() => null);
    }
    const { data } = await api.post('/auth/register/receiver', payload);
    persistSession(data.token, data.user, data.profile, true);
    return data.user;
  };

  const registerOrganization = async (formData) => {
    const { data } = await api.post('/auth/register/organization', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    persistSession(data.token, data.user, data.profile, true);
    return data.user;
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => null);
    }
    localStorage.removeItem('bdp_token');
    sessionStorage.removeItem('bdp_token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        registerDonor,
        registerReceiver,
        registerOrganization,
        logout,
        refreshSession: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
