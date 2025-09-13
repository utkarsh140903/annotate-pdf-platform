import React from 'react';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
// Auth components
import Login from './components/Login';
import Register from './components/Register';
// Main pages
import Dashboard from './pages/Dashboard';
import PDFViewer from './pages/PDFViewer';

import './App.css';



function App() {

  return (
    
    <AuthProvider>
     
      <Router>
        <div className="App">
          {/* Routing setup */}
          <Routes>
            {/* Public routes - bina login ke access kr skte hain */}
            <Route path="/login" element={<Login />} /> 
            <Route path="/register" element={<Register />} /> 
            
            {/* Protected routes - login k baad hi access ho skte hain */}
            {/* Dashboard route - main page after login */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard /> 
              </ProtectedRoute>
            } />
            {/* PDF viewer route - individual PDF viewing */}
            <Route path="/pdf/:uuid" element={
              <ProtectedRoute>
                <PDFViewer /> 
              </ProtectedRoute>
            } />
            
            {/* Default redirect - root path pe dashboard bhej dete hain */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            {/* <Route path="*" element={<div>Page not found!</div>} /> */} {/* 404 page add krna tha */}
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}


export default App;
