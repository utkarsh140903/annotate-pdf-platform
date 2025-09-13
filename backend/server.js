require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');


const authRoutes = require('./routes/auth');
const pdfRoutes = require('./routes/pdf');
const highlightRoutes = require('./routes/highlight');

// console.log('Server starting...');
const app = express();


// app.use(express.json());

console.log('Sab kuch load ho gya, ab server setup krte hain...');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Uploads directory created');
} else {
  console.log('📁 Uploads directory already exists');
}

// Middleware
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// console.log('Middleware sab set ho gye'); 


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
console.log('Static files path:', path.join(__dirname, 'uploads'));

// MongoDB se connect krte hain 
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pdf_annotator', {
  useNewUrlParser: true, 
  useUnifiedTopology: true, 
})
.then(() => {
  console.log('MongoDB se successfully connect ho gye! 🎉');
  console.log('Database name:', mongoose.connection.name);
})
.catch((err) => {
  console.error('Arre yaar MongoDB connect nhi ho rha:', err);
  // process.exit(1); 
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/highlight', highlightRoutes);

// Health check endpoint - postman mein test krne k liye banaya tha
app.get('/api/health', (req, res) => {
  
  res.json({ 
    message: 'PDF Annotator API chal rha hai properly!',
    status: 'ok',
    timestamp: new Date().toISOString() 
  });
});

// Error handling middleware - ye last mein add krna pada tha
// jab errors properly handle nhi ho rhe the
app.use((errr, req, res, next) => { 
  console.error('❌ Server mein error aaya:', errr.stack);
  
  
  if (process.env.NODE_ENV === 'development') {
    console.log('Req URL:', req.url);
    console.log('Req method:', req.method);
  }
  
  res.status(500).json({ 
    message: 'Kuch to gadbad hai server mein!', 
    error: errr.message,

  });
});

// Port setup
const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(`🚀 Server successfully chal rha hai port ${PORT} pe!`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log('Ab frontend start kr skte hain...'); 
});
