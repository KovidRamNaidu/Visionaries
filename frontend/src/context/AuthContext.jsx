import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const AUTH_KEY = 'marketmind_auth';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const stored = localStorage.getItem(AUTH_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch { return null; }
    });

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem(AUTH_KEY, JSON.stringify(userData));
    };

    const signup = (userData) => {
        // Store user in "database" (localStorage users list)
        const usersKey = 'marketmind_users';
        const users = JSON.parse(localStorage.getItem(usersKey) || '[]');

        // Check if email already exists
        if (users.find(u => u.email === userData.email)) {
            throw new Error('An account with this email already exists');
        }

        users.push({
            ...userData,
            createdAt: new Date().toISOString(),
        });
        localStorage.setItem(usersKey, JSON.stringify(users));

        // Auto-login after signup
        login(userData);
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(AUTH_KEY);
    };

    const updateProfile = (updates) => {
        const updated = { ...user, ...updates };
        setUser(updated);
        localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
        // Also update in users database
        try {
            const usersKey = 'marketmind_users';
            const users = JSON.parse(localStorage.getItem(usersKey) || '[]');
            const idx = users.findIndex(u => u.email === user.email);
            if (idx >= 0) {
                users[idx] = { ...users[idx], ...updates };
                localStorage.setItem(usersKey, JSON.stringify(users));
            }
        } catch { }
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}

export default AuthContext;
