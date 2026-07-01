import React, { createContext, useState, useEffect } from 'react';
import { getUserByUsername } from '../utils/localStorageUtils';

// AuthContext provides authentication state and methods to the app
export const AuthContext = createContext();

/**
 * AuthProvider
 * Manages authentication state, persists session in localStorage, and exposes login/logout methods.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('authUser');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to parse authUser from localStorage:', err);
        setUser(null);
      }
    }
  }, []);

  // Persist user to localStorage on change
  useEffect(() => {
    if (user) {
      localStorage.setItem('authUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('authUser');
    }
  }, [user]);

  /**
   * login
   * Authenticates user by username and password.
   * On success, sets user state and persists session.
   * @param {Object} credentials - { username, password }
   * @returns {boolean} true if login successful, false otherwise
   */
  const login = ({ username, password }) => {
    const foundUser = getUserByUsername(username);
    if (
      foundUser &&
      foundUser.password === password // In real apps, use hashed passwords!
    ) {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  /**
   * logout
   * Clears user session.
   */
  const logout = () => {
    setUser(null);
  };

  /**
   * registerAndLogin
   * For registration flow: sets user state after registration.
   * @param {Object} userObj - user object to set as authenticated
   */
  const registerAndLogin = (userObj) => {
    setUser(userObj);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        registerAndLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}