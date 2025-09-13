const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// console.log('User model load ho rha hai...'); 


const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true // extra spaces remove kr deta hai - smart feature
    // validate kiya tha email format but mongoose by default check krta hai
  },
  password: {
    type: String,
    required: true, 
    minlength: 6 
    // maxlength: 100 // ye add krna tha but bcrypt hash kr deta hai anyway
  },
  firstName: {
    type: String,
    required: true, 
    trim: true 
  },
  lastName: {
    type: String,
    required: true,
    trim: true
    // default: '' // ye try kiya tha but required true hai to kaam nhi aaya
  }
}, {
  timestamps: true
});

// Password ko hash krte hain save krne se pehle - security k liye
// pre middleware use kiya hai - ye save se pehle run hota hai
userSchema.pre('save', async function(next) {
  // agar password modify nhi hua to skip kr do
  if (!this.isModified('password')) return next();
  
  try {
    // Salt generate krte hain - 10 rounds kaafi hai usually
    const saltRounds = 10; 
    const salt = await bcrypt.genSalt(saltRounds);
    // console.log('Salt generated:', salt); 
    
    // Password hash krte hain salt k saath
    this.password = await bcrypt.hash(this.password, salt);
  
    next();
  } catch (err) {
    console.error('Password hashing mein error:', err); 
    next(err);
  }
});


userSchema.methods.comparePassword = async function(candidatePass) { 
  try {
    // console.log('Password compare kr rhe hain...'); 
    const isMatched = await bcrypt.compare(candidatePass, this.password);
    // console.log('Password match result:', isMatched); 
    return isMatched;
  } catch (err) {
    console.error('Password comparison mein error:', err);
    return false; 
  }
};

// JSON output mein password nhi dikhana chahiye - security issue hogi
// frontend ko password bhejne ka koi matlab nhi
userSchema.methods.toJSON = function() {
  const userObj = this.toObject(); 
  delete userObj.password; 
  
  
  // console.log('User JSON:', userObj);
  return userObj;
};


module.exports = mongoose.model('User', userSchema);

// console.log('User model successfully loaded!'); 
