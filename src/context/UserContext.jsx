// context/UserContext.jsx
import React, { createContext, useState, useEffect } from 'react';
import { isTokenValid, getTokenPayload, removeTokens, getUserData } from '../utils/jwt';

export const UserContext = createContext({
  userType: null,
  setUserType: () => {},
  isAuthenticated: false,
  logout: () => {},
  user: null
});

export const UserProvider = ({ children }) => {
  const [userType, setUserType] = useState(() => {
    // Initialize from localStorage if available
    const savedUserType = localStorage.getItem('userType');
    return savedUserType || null;
  });
  
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return isTokenValid();
  });
  
  const [user, setUser] = useState(() => {
    const savedUser = getUserData();
    return savedUser || null;
  });

  // Check token validity on mount and when userType changes
  useEffect(() => {
    const checkAuth = () => {
      const valid = isTokenValid();
      setIsAuthenticated(valid);
      
      if (!valid && userType) {
        // Token is invalid but userType exists, clear everything
        setUserType(null);
        setUser(null);
        removeTokens();
      }
    };

    checkAuth();
    
    // Check token validity every 5 minutes
    const interval = setInterval(checkAuth, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [userType]);

  // Save to localStorage whenever userType changes
  useEffect(() => {
    if (userType) {
      localStorage.setItem('userType', userType);
    } else {
      localStorage.removeItem('userType');
    }
  }, [userType]);

  const logout = () => {
    setUserType(null);
    setUser(null);
    setIsAuthenticated(false);
    removeTokens();
  };

  console.log('user type is:', userType);
  console.log('is authenticated:', isAuthenticated);
  console.log('user data:', user);

  return (
    <UserContext.Provider value={{ 
      userType, 
      setUserType, 
      isAuthenticated, 
      logout,
      user 
    }}>
      {children}
    </UserContext.Provider>
  );
};