// ============================================================
// Auth Context - Mock authentication for ClassMaster demo
// Accepts any email/password combination
// ============================================================

import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User } from "@/lib/types";

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_KEY = "classmaster_auth";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check localStorage for existing session
        try {
            const stored = localStorage.getItem(AUTH_KEY);
            if (stored) {
                setUser(JSON.parse(stored));
            }
        } catch {
            localStorage.removeItem(AUTH_KEY);
        }
    }, []);

    const login = async (email: string, _password: string) => {
        // Mock auth - accept any credentials
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay

        const mockUser: User = {
            id: "admin-1",
            name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            email,
            role: "admin",
        };

        setUser(mockUser);
        localStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(AUTH_KEY);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
