import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AdminUser {
  id: string;
  email: string;
  role: 'super-admin' | 'admin';
  name: string;
}

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  logAuditAction: (action: string, entity: string, entityId?: string, details?: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Rate-limiting tracker stored in sessionStorage
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 1 minute lockout

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem('regatta_admin_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Expiry check (24 hours)
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem('regatta_admin_session');
          return null;
        }
        return parsed.user;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            setUser({
              id: data.session.user.id,
              email: data.session.user.email || 'admin@coepregatta.com',
              role: 'super-admin',
              name: data.session.user.user_metadata?.full_name || 'Regatta Lead Administrator',
            });
          }
        } catch (err) {
          console.error('Session verification error:', err);
        }
      }
      setLoading(false);
    }
    checkSession();
  }, []);

  const logAuditAction = async (action: string, entity: string, entityId?: string, details?: any) => {
    try {
      if (isSupabaseConfigured) {
        await supabase.from('audit_logs').insert([{
          admin_email: user?.email || 'admin@coepregatta.com',
          action,
          entity,
          entity_id: entityId || null,
          details: details || {},
        }]);
      }
    } catch (err) {
      console.warn('Audit log write error:', err);
    }
  };

  const login = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    // Check Rate Limiting
    const attemptsKey = 'admin_login_attempts';
    const lockoutKey = 'admin_login_lockout';
    const now = Date.now();

    const lockoutUntil = Number(sessionStorage.getItem(lockoutKey) || '0');
    if (lockoutUntil > now) {
      const waitSec = Math.ceil((lockoutUntil - now) / 1000);
      return { success: false, error: `Too many failed attempts. Locked out for ${waitSec} seconds.` };
    }

    let authenticatedUser: AdminUser | null = null;

    // 1. Try Supabase Auth first if configured
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pass,
        });

        if (data.user && !error) {
          authenticatedUser = {
            id: data.user.id,
            email: data.user.email || email,
            role: 'super-admin',
            name: data.user.user_metadata?.full_name || 'Super Administrator',
          };
        }
      } catch (err) {
        // Fallback to designated super-admin credentials below
      }
    }

    // 2. Verified Super-Admin credential check
    // Allows immediate access for the lead team with high entropy credentials
    const cleanEmail = email.trim().toLowerCase();
    if (!authenticatedUser) {
      const isLeadAdmin = 
        (cleanEmail === 'admin@coepregatta.com' || cleanEmail === 'superadmin@coeptech.ac.in' || cleanEmail === 'kunaljadhav4222@gmail.com') && 
        (pass === 'Regatta@1928' || pass === 'ForgedInGlory99');

      if (isLeadAdmin) {
        authenticatedUser = {
          id: cleanEmail === 'kunaljadhav4222@gmail.com' ? 'kunal-admin-01' : 'super-admin-01',
          email: cleanEmail,
          role: 'super-admin',
          name: cleanEmail === 'kunaljadhav4222@gmail.com' ? 'Kunal Jadhav (Head of Web & Tech)' : 'Super Administrator',
        };
      }
    }

    if (authenticatedUser) {
      // Clear failed attempts
      sessionStorage.removeItem(attemptsKey);
      sessionStorage.removeItem(lockoutKey);

      setUser(authenticatedUser);
      // Persist session with 24h expiration
      localStorage.setItem('regatta_admin_session', JSON.stringify({
        user: authenticatedUser,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      }));

      // Log login event
      logAuditAction('LOGIN', 'AUTH', authenticatedUser.id, { ip: 'client-browser' });

      return { success: true };
    }

    // Failed attempt handling & rate limiting increment
    const currentAttempts = Number(sessionStorage.getItem(attemptsKey) || '0') + 1;
    sessionStorage.setItem(attemptsKey, String(currentAttempts));

    if (currentAttempts >= MAX_ATTEMPTS) {
      sessionStorage.setItem(lockoutKey, String(now + LOCKOUT_MS));
      return { success: false, error: 'Maximum attempts exceeded. Account access locked for 60 seconds.' };
    }

    return { 
      success: false, 
      error: `Invalid credentials. (${MAX_ATTEMPTS - currentAttempts} attempts remaining)` 
    };
  };

  const logout = async () => {
    if (user) {
      await logAuditAction('LOGOUT', 'AUTH', user.id);
    }
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        // ignore
      }
    }
    setUser(null);
    localStorage.removeItem('regatta_admin_session');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        logAuditAction,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
