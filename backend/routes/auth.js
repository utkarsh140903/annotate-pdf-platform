const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// console.log('Auth routes load ho rhe hain...'); 
const router = express.Router();


const generateToken = (userId) => {

  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' }); // 24 ghante valid rahega
  
};


router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    

    // Input validation 
    if (!email || !password || !firstName || !lastName) {
      console.log('Registration mein koi field missing hai'); 
      return res.status(400).json({ 
message: 'All fields are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
message: 'Password must be at least 6 characters long' 
      });
    }

    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('Duplicate registration attempt:', email); 
      return res.status(400).json({ 
message: 'User with this email already exists' 
      });
    }

    // Nayi user create krte hain
    const newUser = new User({ 
      email,
      password, // ye automatically hash ho jayega pre-save middleware mein
      firstName,
      lastName
    });

    await newUser.save();
    console.log('New user created successfully:', email); 

    // JWT token generate krke bhej dete hain
    const token = generateToken(newUser._id);

    res.status(201).json({
      message: 'User created successfully', 
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName
        
      }
    });
  } catch (err) { 
    console.error('Registration mein koi gadbad:', err.message);
    res.status(500).json({ 
      message: 'Server error during registration'
    });
  }
});


router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Input validation check
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required' 
      });
    }

   
    const userFound = await User.findOne({ email }); 
    if (!userFound) {
      console.log('Login attempt with non-existent email:', email); 
      return res.status(400).json({ 
        message: 'Invalid email or password'
      });
    }

    // Password check krte hain
    const passwordMatch = await userFound.comparePassword(password);
    if (!passwordMatch) {
      console.log('Wrong password attempt for:', email);
      return res.status(400).json({ 
        message: 'Invalid email or password' 
      });
    }

    // JWT token generate krke response mein bhej dete hain
    const authToken = generateToken(userFound._id); 
    
    console.log('Successful login for:', email);
    res.json({
      message: 'Login successful', 
      token: authToken,
      user: {
        id: userFound._id,
        email: userFound.email,
        firstName: userFound.firstName,
        lastName: userFound.lastName
        
      }
    });
  } catch (err) {
    console.error('Login process mein error aaya:', err.message);
    res.status(500).json({ 
      message: 'Server error during login' 
    });
  }
});

// Verify token and get user info
router.get('/verify', authenticateToken, async (req, res) => {
  try {
    res.json({
      message: 'Token is valid',
      user: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName
      }
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({ 
      message: 'Server error during token verification' 
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ 
      message: 'Server error fetching profile' 
    });
  }
});

module.exports = router;
