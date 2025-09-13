import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';



const Login = () => {
  
  
  const [formData, setFormData] = useState({
    email: '', 
    password: '', 
    // confirmPassword: '', 
  });
  
  // console.log('Current form data:', formData); 
  const [isSubmitting, setIsSubmitting] = useState(false); 
  // const [showPassword, setShowPassword] = useState(false); 

  const { login, error, clearError, isAuthenticated } = useAuth(); 
  const navigate = useNavigate();

  
  useEffect(() => {
    if (isAuthenticated) {
      console.log('User already logged in, redirecting to dashboard...'); 
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

 
  useEffect(() => {
    return () => {
      // console.log('Login component unmounting, clearing errors...');
      clearError();
    };
  }, [clearError]);

 
  const handleChange = (e) => {
    const { name, value } = e.target;
    // console.log(`${name} field updated:`, value); 
    
    setFormData(prevData => ({ 
      ...prevData, // spread operator se purana data copy krte hain
      [name]: value 
    }));
    
    clearError();
  };

  // Form submit handle krne ka function
  const handleSubmit = async (e) => {
    e.preventDefault(); // page refresh nhi hone dete
    console.log('Login form submit ho rha hai...'); 
    
    setIsSubmitting(true);
    
    
    const loginResult = await login(formData.email, formData.password);
    console.log('Login result:', loginResult); 
    
    if (loginResult.success) {
      console.log('Login successful! Redirecting to dashboard...'); 
      navigate('/dashboard');
    } else {
      console.log('Login failed:', loginResult.error);
    }
    
    setIsSubmitting(false); 
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Main heading */}
        <h2>Login to PDF Annotator</h2>
       
        
        {/* Error message display - conditional rendering */}
        {error && (
          <div className="error-message">
            {/* console.log('Error displayed:', error) */} 
            {error}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit}>
          {/* Email input field */}
          <div className="form-group">
            <label htmlFor="email">Email</label> 
            <input
              type="email" 
              id="email" 
              name="email"
              value={formData.email}
              onChange={handleChange} 
              required 
              disabled={isSubmitting} 
              placeholder="Enter your email" 
              // autoComplete="email"
            />
          </div>

          {/* Password input field */}
          <div className="form-group">
            <label htmlFor="password">Password</label> 
            <input
              type="password" 
              // type={showPassword ? 'text' : 'password'} 
              id="password"
              name="password"
              value={formData.password} 
              onChange={handleChange}
              required // mandatory field
              disabled={isSubmitting} 
              placeholder="Enter your password" 
              minLength={6} 
              // autoComplete="current-password" 
            />
          </div>

          {/* Submit button */}
          <button 
            type="submit" 
            className="auth-button"
            disabled={isSubmitting} 
            // onClick={() => console.log('Login button clicked')}
          >
            {isSubmitting ? 'Logging in...' : 'Login'} 
            
          </button>
        </form>

        
        <div className="auth-footer">
          <p>
            Don't have an account? 
            <Link to="/register" className="auth-link"> Sign up</Link>
            
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
