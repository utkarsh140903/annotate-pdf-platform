const jwt = require('jsonwebtoken');
const User = require('../models/User');

// console.log('Auth middleware loaded...'); // 

// Token authentication middleware - protected routes k liye
const authenticateToken = async (req, res, next) => {
  // console.log('Auth middleware triggered for:', req.url); 
  try {
    // Authorization header se token extract krte hain
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN format
    
    // console.log('Auth header found:', !!authHeader); 
    // console.log('Token extracted:', !!token); 

    if (!token) {
      console.log('No token provided in request');
      return res.status(401).json({ 
        message: 'Access token required' // login krna padega pehle
      });
    }

    // JWT token verify krte hain
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    // console.log('Token decoded, userId:', decodedToken.userId); 
    
    
    const userFromDB = await User.findById(decodedToken.userId);

    if (!userFromDB) {
      console.log('User not found for token userId:', decodedToken.userId); 
      return res.status(401).json({ 
        message: 'Invalid token' 
      });
    }

    // Request object mein user attach kr dete hain
    req.user = userFromDB;
    // console.log('User attached to request:', userFromDB.email); 
    next(); // next middleware ya route handler ko control pass krte hain
  } catch (err) {
    console.error('Auth middleware mein error aaya:', err.message); 
    
    // Different types ke errors handle krte hain
    if (err.name === 'TokenExpiredError') {
      console.log('Token expired for user'); 
      return res.status(401).json({ 
        message: 'Token expired' 
      });
    } else if (err.name === 'JsonWebTokenError') {
      console.log('Invalid JWT token format'); 
      return res.status(401).json({ 
        message: 'Invalid token' 
      });
    } else {
      console.error('Unexpected auth middleware error:', err); 
      return res.status(500).json({ 
        message: 'Server error' 
      });
    }
  }
};

module.exports = { 
  authenticateToken 
  // optionalAuth: optionalAuthMiddleware // optional auth add krna tha but need nhi lagi
};
