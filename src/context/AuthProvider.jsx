import React, { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

const USERS_KEY = 'APP_USERS';
const CURRENT_USER_KEY = 'CURRENT_USER';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = () => {
      try {
        createDefaultAdmin();

        const storedUser = localStorage.getItem(CURRENT_USER_KEY);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setUserProfile(parsedUser);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // -----------------------------
  // Helpers
  // -----------------------------
  const getAllUsers = () => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  };

  const saveAllUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const createDefaultAdmin = () => {
    const users = getAllUsers();
    const adminExists = users.some((u) => u.email === 'admin@example.com');

    if (!adminExists) {
      const adminUser = {
        id: Date.now().toString(),
        email: 'admin@example.com',
        password: 'SuperSecurePassword123!',
        full_name: 'Super Admin',
        is_admin: true,
        created_at: new Date().toISOString(),
      };

      const updatedUsers = [...users, adminUser];
      saveAllUsers(updatedUsers);
      console.log('✅ Default admin created: admin@example.com');
    } else {
      console.log('ℹ️ Default admin already exists.');
    }
  };

  // -----------------------------
  // Auth Actions
  // -----------------------------
  const signUp = (email, password, fullName) => {
    const users = getAllUsers();
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) throw new Error('Email already registered.');

    const newUser = {
      id: Date.now().toString(),
      email,
      password,
      full_name: fullName,
      is_admin: false,
      created_at: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    saveAllUsers(updatedUsers);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));

    setUser(newUser);
    setUserProfile(newUser);
    return newUser;
  };

  const signIn = (email, password) => {
    const users = getAllUsers();
    const existingUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!existingUser) throw new Error('Invalid email or password.');

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(existingUser));
    setUser(existingUser);
    setUserProfile(existingUser);

    return existingUser;
  };

  const signOut = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
    setUserProfile(null);
  };

  // -----------------------------
  // Role-Based Access Helpers
  // -----------------------------
  const isAdmin = userProfile?.is_admin === true;

  const canAccess = (roleRequired) => {
    if (roleRequired === 'admin') return isAdmin;
    if (roleRequired === 'user') return !!user;
    return false;
  };

  // -----------------------------
  // Context Value
  // -----------------------------
  const value = {
    user,
    userProfile,
    loading,
    isAdmin,
    canAccess,
    signUp,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
