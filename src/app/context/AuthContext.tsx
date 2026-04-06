import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "admin";
  avatar?: string;
  createdAt: string;
}

interface RegisteredUser extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string, phone?: string) => { success: boolean; error?: string };
  signOut: () => void;
  updateProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_USER: RegisteredUser = {
  id: "admin-001",
  name: "Shop Admin",
  email: "admin@shopzone.in",
  password: "Admin@123",
  role: "admin",
  avatar: "SA",
  createdAt: "2024-01-01",
};

const STORAGE_KEY = "shopzone_users";
const SESSION_KEY = "shopzone_session";

function getStoredUsers(): RegisteredUser[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [ADMIN_USER];
  } catch {
    return [ADMIN_USER];
  }
}

function saveUsers(users: RegisteredUser[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Ensure admin user exists
    const users = getStoredUsers();
    if (!users.find((u) => u.email === ADMIN_USER.email)) {
      saveUsers([ADMIN_USER, ...users]);
    }
    // Restore session
    try {
      const session = localStorage.getItem(SESSION_KEY);
      if (session) {
        const sessionUser = JSON.parse(session) as User;
        setUser(sessionUser);
      }
    } catch {}
  }, []);

  const signIn = (emailOrPhone: string, password: string) => {
    const users = getStoredUsers();
    const input = emailOrPhone.trim();

    // Check if input is email or phone number
    const found = users.find((u) => {
      const emailMatch = u.email.toLowerCase() === input.toLowerCase();
      const phoneMatch = u.phone && u.phone === input;
      return (emailMatch || phoneMatch) && u.password === password;
    });

    if (!found) {
      return { success: false, error: "Invalid email/mobile or password. Please try again." };
    }
    const { password: _, ...safeUser } = found;
    setUser(safeUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return { success: true };
  };

  const register = (name: string, email: string, password: string, phone?: string) => {
    const users = getStoredUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: "An account with this email already exists." };
    }
    const newUser: RegisteredUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      phone,
      password,
      role: "customer",
      avatar: name.substring(0, 2).toUpperCase(),
      createdAt: new Date().toISOString().split("T")[0],
    };
    saveUsers([...users, newUser]);
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return { success: true };
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    const users = getStoredUsers();
    saveUsers(users.map((u) => (u.id === user.id ? { ...u, ...data } : u)));
  };

  return (
    <AuthContext.Provider
      value={{ user, isAdmin: user?.role === "admin", signIn, register, signOut, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
