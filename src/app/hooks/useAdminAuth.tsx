import { useState, useEffect } from 'react';
import { getAdminToken, signInAdmin, signOutAdmin } from '../utils/adminSession';

interface AdminAuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useAdminAuth() {
  const [authState, setAuthState] = useState<AdminAuthState>({
    isAuthenticated: false,
    isLoading: true
  });

  // Restore an existing Supabase session on mount (refreshing it if needed)
  useEffect(() => {
    let active = true;
    getAdminToken().then((token) => {
      if (active) setAuthState({ isAuthenticated: !!token, isLoading: false });
    });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await signInAdmin(email, password);
      setAuthState({ isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch {
      return { success: false, error: 'Email o contraseña incorrectos.' };
    }
  };

  const logout = async () => {
    await signOutAdmin();
    setAuthState({ isAuthenticated: false, isLoading: false });
  };

  return {
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    login,
    logout
  };
}
