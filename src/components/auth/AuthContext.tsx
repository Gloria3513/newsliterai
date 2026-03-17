"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/supabase/types";

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  school?: string;
  grade?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (data: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    school?: string;
    grade?: string;
  }) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("newsiq_users")
      .select("id, email, name, role, school, grade")
      .eq("id", userId)
      .single();
    return data as User | null;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        setUser(profile);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [fetchProfile]);

  useEffect(() => {
    refresh();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          setUser(profile);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, [refresh, fetchProfile]);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    await refresh();
    return {};
  };

  const signup = async (info: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    school?: string;
    grade?: string;
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email: info.email,
      password: info.password,
    });
    if (error) return { error: error.message };
    if (!data.user) return { error: "회원가입에 실패했습니다." };

    const { error: profileError } = await supabase.from("newsiq_users").insert({
      id: data.user.id,
      email: info.email,
      name: info.name,
      role: info.role,
      school: info.school || null,
      grade: info.grade || null,
    });
    if (profileError) return { error: profileError.message };

    await refresh();
    return {};
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
