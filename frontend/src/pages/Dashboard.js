import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { pdfAPI } from '../services/api';
import './Dashboard.css';



const Dashboard = () => {
  
 
  const [pdfs, setPdfs] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const [uploading, setUploading] = useState(false); 
  const [searchTerm, setSearchTerm] = useState(''); 
  // const [sortBy, setSortBy] = useState('date'); 

  const { user, logout } = useAuth(); 
  const navigate = useNavigate(); 

  
  useEffect(() => {
    console.log('Dashboard mounted, loading PDFs...'); 
    loadPDFs();
  }, []);

  
  const loadPDFs = async () => {
    try {
      setLoading(true); 
      console.log('API call kr rhe hain PDFs k liye...'); 
      
      const response = await pdfAPI.list();
      console.log('PDFs loaded:', response.data.pdfs.length); 
      
      setPdfs(response.data.pdfs); 
      setError(null); 
    } catch (err) {
      console.error('PDFs load krne mein error:', err);
      setError('Failed to load PDFs'); 
     
    } finally {
      setLoading(false); 
    }
  };

 
  const handleFileUpload = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) {
      console.log('Koi file select nhi kii user ne'); 
      return;
    }

    console.log('File selected:', selectedFile.name); // debug file info
    
    // Check krte hain ki PDF hai ya nhi
    if (selectedFile.type !== 'application/pdf') {
      console.log('Non-PDF file selected:', selectedFile.type); // debug
      setError('Please select a PDF file'); // file type validation
      return;
    }

    try {
      setUploading(true); // upload loading start
      setError(null); // error clear
      
      console.log('File upload start kr rhe hain...'); // debug

      // FormData create krte hain file k liye
      const fileData = new FormData(); // formData ki jagah fileData use kiya
      fileData.append('pdf', selectedFile); // file attach
      fileData.append('title', selectedFile.name.replace('.pdf', '')); // title without extension
      
      console.log('FormData ready, API call kr rhe hain...'); // debug
      await pdfAPI.upload(fileData);
      
      console.log('File upload successful! \ud83c\udf89'); // success msg
      
      // PDFs list reload krte hain new file dikhane k liye
      await loadPDFs();
      
      // File input clear kr dete hain next upload k liye
      event.target.value = '';
      
    } catch (uploadErr) { // variable name change kiya
      console.error('Upload mein gadbad:', uploadErr);
      setError(uploadErr.response?.data?.message || 'Failed to upload PDF');
      // upload process mein koi error aa gyi
    } finally {
      setUploading(false); // loading state off
      console.log('Upload process complete'); // debug
    }
  };

  // PDF delete krne ka function
  const handleDeletePDF = async (pdfUuid, pdfTitle) => { // clear parameter names
    // User se confirm krte hain delete k liye
    const confirmDelete = window.confirm(`Are you sure you want to delete "${pdfTitle}"?`); // confirmation dialog
    if (!confirmDelete) {
      console.log('User ne delete cancel kr diya'); // debug
      return;
    }

    try {
      console.log('Deleting PDF:', pdfTitle); // debug
      await pdfAPI.delete(pdfUuid); // API call
      console.log('PDF deleted successfully!'); // success log
      await loadPDFs(); // list refresh
    } catch (deleteErr) {
      console.error('Delete mein problem:', deleteErr);
      setError('Failed to delete PDF'); // delete operation fail
    }
  };

  // PDF open krne ka function - viewer page pe navigate krte hain
  const handleOpenPDF = (pdfUuid) => {
    console.log('Opening PDF:', pdfUuid); // debug
    navigate(`/pdf/${pdfUuid}`);
  };

  // File size ko readable format mein convert krte hain
  const formatFileSize = (fileSizeBytes) => { // clear parameter name
    if (fileSizeBytes === 0) return '0 Bytes';
    
    const kilobyte = 1024; // constant value
    const sizeUnits = ['Bytes', 'KB', 'MB', 'GB']; // size units array
    const unitIndex = Math.floor(Math.log(fileSizeBytes) / Math.log(kilobyte));
    
    const convertedSize = parseFloat((fileSizeBytes / Math.pow(kilobyte, unitIndex)).toFixed(2));
    return convertedSize + ' ' + sizeUnits[unitIndex];
    // return `${convertedSize} ${sizeUnits[unitIndex]}`; // template literal version
  };

  // Date ko readable format mein convert krte hain
  const formatDate = (dateStr) => { // shorter parameter name
    // Date object banate hain aur format krte hain
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric', // full year
      month: 'short', // short month name
      day: 'numeric', // day number
      hour: '2-digit', // hour in 2 digits
      minute: '2-digit' // minute in 2 digits
    });
    // Indian format try kiya tha but US format better lagta hai
    // return dateObj.toLocaleDateString('hi-IN');
  };

  // Search functionality - title ya filename mein search krte hain
  const filteredPDFs = pdfs.filter(pdfItem => {
    const searchTermLower = searchTerm.toLowerCase();
    return (
      pdfItem.title.toLowerCase().includes(searchTermLower) || // title mein search
      pdfItem.originalName.toLowerCase().includes(searchTermLower) // filename mein search
    );
  });
  
  // console.log('Filtered PDFs count:', filteredPDFs.length); // debug filter

  return (
    <div className="dashboard">
      {/* Header section with title and user info */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>PDF Annotator</h1>
          {/* <h1>📄 PDF Annotator</h1> */} {/* emoji version try kiya tha */}
          <div className="header-actions">
            <span className="welcome-text">
              Welcome, {user?.firstName} {user?.lastName}
              {/* user greeting display krte hain */}
            </span>
            <button 
              onClick={logout} 
              className="logout-btn"
              // onClick={() => { console.log('Logout clicked'); logout(); }} // debug version
            >
              Logout
              {/* logout button - session clear kr deta hai */}
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          {/* Main actions section */}
          <div className="dashboard-actions">
            <div className="upload-section">
              <h2>My PDF Library</h2>
              {/* user ke PDFs ka collection display */}
              <div className="upload-controls">
                <label className="upload-btn" htmlFor="pdf-upload">
                  {uploading ? 'Uploading...' : 'Upload PDF'}
                  {/* upload state ke hisaab se text change hota hai */}
                </label>
                {/* Hidden file input - label se trigger hota hai */}
                <input
                  id="pdf-upload"
                  type="file"
                  accept=".pdf" // sirf PDF files allow krte hain
                  onChange={handleFileUpload} // file select hone pe function call
                  disabled={uploading} // upload k time disable
                  style={{ display: 'none' }} // hide kr diya, label se access
                  // multiple // multiple files support add krna tha but single file better
                />
              </div>
            </div>

            {/* Search section */}
            <div className="search-section">
              <input
                type="text"
                placeholder="Search PDFs..." // search functionality k liye placeholder
                // real-time search feature hai ye
                value={searchTerm} // controlled input
                onChange={(e) => {
                  // console.log('Search term:', e.target.value); // debug search
                  setSearchTerm(e.target.value);
                }}
                className="search-input"
              />
            </div>
          </div>

          {/* Error message display */}
          {error && (
            <div className="error-message">
              {/* console.log('Showing error:', error) */} {/* debug error */}
              {error}
              <button 
                onClick={() => {
                  console.log('Error dismissed by user'); // debug
                  setError(null);
                }} 
                className="error-close"
                title="Close error" // error dismiss krne k liye tooltip
              >
                ×
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading PDFs...</p>
                {/* loading indicator for PDFs fetch */}
              </div>
            </div>
          ) : (
            <div className="pdf-grid">
              {/* PDF grid or empty state */}
              {filteredPDFs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-content">
                    <div className="empty-icon">📄</div>
                    {/* <div className="empty-icon">😔</div> */} {/* sad face try kiya tha */}
                    <h3>No PDFs found</h3>
                    {/* empty state message */}
                    <p>
                      {searchTerm 
                        ? 'No PDFs match your search criteria' 
                        : 'Upload your first PDF to get started'}
                      {/* conditional message search ya empty state k liye */}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                {/* PDF cards mapping */}
                {filteredPDFs.map(pdfItem => ( // changed variable name from pdf to pdfItem
                  <div key={pdfItem.uuid} className="pdf-card">
                    {/* PDF preview section */}
                    <div className="pdf-preview">
                      <div className="pdf-icon">📄</div>
                      {/* <div className="pdf-icon">🔖</div> */} {/* different icon try kiya tha */}
                    </div>
                    {/* PDF information */}
                    <div className="pdf-info">
                      <h3 className="pdf-title" title={pdfItem.title}>
                        {pdfItem.title}
                      </h3>
                      <p className="pdf-filename" title={pdfItem.originalName}>
                        {pdfItem.originalName}
                      </p>
                      {/* Meta information */}
                      <div className="pdf-meta">
                        <span className="pdf-size">
                          {formatFileSize(pdfItem.fileSize)} {/* size display */}
                        </span>
                        <span className="pdf-date">
                          {formatDate(pdfItem.createdAt)} {/* upload date */}
                        </span>
                      </div>
                    </div>
                    {/* Action buttons */}
                    <div className="pdf-actions">
                      <button
                        onClick={() => {
                          console.log('Opening PDF:', pdfItem.title); // debug
                          handleOpenPDF(pdfItem.uuid);
                        }}
                        className="action-btn open-btn"
                        title="Open PDF" // PDF viewer mein jaane k liye tooltip
                        // navigation krta hai PDF viewer page pe
                      >
                        Open
                        {/* PDF khulne ka button */}
                      </button>
                      <button
                        onClick={() => {
                          console.log('Delete clicked for:', pdfItem.title); // debug
                          handleDeletePDF(pdfItem.uuid, pdfItem.title);
                        }}
                        className="action-btn delete-btn"
                        title="Delete PDF" // PDF delete krne k liye tooltip
                        // confirmation ke saath delete krta hai
                      >
                        Delete
                        {/* 🗑️ Delete */} {/* emoji version try kiya tha */}
                      </button>
                    </div>
                  </div>
                ))}
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
