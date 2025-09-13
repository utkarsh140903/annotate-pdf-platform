import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api'; 


// Context create krte hain authentication k liye
const AuthContext = createContext();


export const useAuth = () => {
  const authCtx = useContext(AuthContext); 
  if (!authCtx) { 
    console.error('Auth context missing! Provider wrap krna bhul gye kya?'); 
    throw new Error('useAuth must be used within an AuthProvider'); 
  }
  return authCtx;
};

// Auth provider component
export const AuthProvider = ({ children }) => {
  // console.log('AuthProvider render ho rha hai'); 
  
  // State variables for authentication
  const [currentUser, setCurrentUser] = useState(null); 
  const [isLoading, setIsLoading] = useState(true); 
  const [authError, setAuthError] = useState(null); 


  useEffect(() => {
    console.log('AuthProvider mounted, checking auth status...'); 
    checkAuthStatus();
  }, []);


  const checkAuthStatus = async () => {
    try {
      // LocalStorage se token aur user data lete hain
      const savedToken = localStorage.getItem('authToken');
      const savedUserData = localStorage.getItem('user');
      
      console.log('Saved token exists:', !!savedToken); 
      console.log('Saved user data exists:', !!savedUserData); 
      
      if (savedToken && savedUserData) {
      
        const userDataObj = JSON.parse(savedUserData);
        setCurrentUser(userDataObj);
        console.log('User loaded from localStorage:', userDataObj.email); 
        
       
        await authAPI.verify();
        console.log('Token verification successful!'); 
      } else {
        console.log('No saved auth data found'); 
      }
    } catch (err) {
      console.error('Auth status check mein error:', err); 
      
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      setCurrentUser(null);
      console.log('Cleared invalid auth data');
    } finally {
      setIsLoading(false);
      console.log('Auth status check complete'); 
    }
  };

  // Login function
  const loginUser = async (userEmail, userPassword) => {
    try {
      setAuthError(null); 
      setIsLoading(true); 
      
      console.log('Login attempt for:', userEmail); 

  
      const loginResponse = await authAPI.login({ email: userEmail, password: userPassword });
      const { token, user: loggedInUser } = loginResponse.data;
      
      console.log('Login successful!', loggedInUser.email); 

      // LocalStorage mein save krte hain
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      
      // State update krte hain
      setCurrentUser(loggedInUser);

      return { success: true };
    } catch (loginErr) {
      console.error('Login mein error aaya:', loginErr); // error log
      const errMsg = loginErr.response?.data?.message || 'Login failed'; // login process mein error
      setAuthError(errMsg);
      return { success: false, error: errMsg };
    } finally {
      setIsLoading(false); 
    }
  };

  // Register function 
  const registerUser = async (newUserData) => {
    try {
      setAuthError(null); 
      setIsLoading(true); 
      
      console.log('Registration attempt for:', newUserData.email);

      // API call registration k liye
      const regResponse = await authAPI.register(newUserData);
      const { token, user: registeredUser } = regResponse.data;
      
      console.log('Registration successful!', registeredUser.email); 

      // LocalStorage mein save krte hain
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(registeredUser));
      
      // State update
      setCurrentUser(registeredUser);

      return { success: true };
    } catch (regErr) {
      console.error('Registration mein problem:', regErr);
      const errMsg = regErr.response?.data?.message || 'Registration failed'; 
      setAuthError(errMsg);
      return { success: false, error: errMsg };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function - user ko logout krte hain
  const logoutUser = () => {
    console.log('User logout ho rha hai...'); 
    
   
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    
    // States clear 
    setCurrentUser(null);
    setAuthError(null);
    
    console.log('Logout complete!'); 
  };

  
  const clearAuthError = () => {
    
    setAuthError(null);
  };

  // Context value object 
  const contextValue = {
    user: currentUser, 
    loading: isLoading, 
    error: authError,
    login: loginUser,
    register: registerUser, 
    logout: logoutUser, 
    clearError: clearAuthError, 
    isAuthenticated: !!currentUser,
    // isLoggedIn: !!currentUser, 
  };

  return (
    <>
   
    <AuthContext.Provider value={contextValue}>
      {children} 
    </AuthContext.Provider>
    </>
  );
};
