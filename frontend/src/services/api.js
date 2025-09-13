import axios from 'axios';

// API base URL - environment variable se lete hain ya localhost use krte hain
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
// const API_BASE_URL = 'http://localhost:3001/api'; 

console.log('API Base URL:', API_BASE_URL);

// Axios instance create krte hain - reusable config k liye
const apiClient = axios.create({
  baseURL: API_BASE_URL, // base URL set
  headers: {
    'Content-Type': 'application/json', 
  },
  // timeout: 10000, // 10 seconds 
});

// Request interceptor 
apiClient.interceptors.request.use((reqConfig) => {
  
  const authToken = localStorage.getItem('authToken');
  
  if (authToken) {
  
    reqConfig.headers.Authorization = `Bearer ${authToken}`;
    // console.log('Token added to request:', reqConfig.url); 
  } else {
    console.log('No auth token found for request:', reqConfig.url); 
  }
  
  return reqConfig;
}, (reqError) => {
  console.error('Request interceptor error:', reqError); 
});

// Response interceptor - error handling aur unauthorized access k liye
apiClient.interceptors.response.use(
  (response) => {
    // Success response ko as-is return krte hain
    // console.log('API Response:', response.config.url); 
    return response;
  },
  (responseError) => {
    console.error('API Error Response:', responseError.response?.status, responseError.config?.url); 
    
    // Agar 401 (Unauthorized) aaya to logout kr dete hain
    if (responseError.response?.status === 401) {
      console.log('Token expired/invalid, logging out user...'); 
      // LocalStorage clear kr dete hain
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Login page pe redirect
      window.location.href = '/login';
    }
    
    return Promise.reject(responseError);
  }
);

// Authentication API functions - login/register k liye
export const authAPI = {
  // User registration
  register: (newUserData) => {
    console.log('Calling register API...'); 
    return apiClient.post('/auth/register', newUserData);
  },
  // User login
  login: (loginCredentials) => {
    console.log('Calling login API...'); 
    return apiClient.post('/auth/login', loginCredentials);
  },
 
  verify: () => {
  
    return apiClient.get('/auth/verify');
  },
  // Get user profile
  getProfile: () => {
    console.log('Fetching user profile...'); 
    return apiClient.get('/auth/profile');
  },
};

// PDF API functions - PDF operations k liye
export const pdfAPI = {
 
  upload: (fileFormData) => {
    console.log('Uploading PDF file...'); 
    return apiClient.post('/pdf/upload', fileFormData, {
      headers: { 'Content-Type': 'multipart/form-data' }, 
      // onUploadProgress: (progressEvent) => { // progress tracking add krna tha
      //   console.log('Upload progress:', progressEvent.loaded / progressEvent.total * 100 + '%');
      // }
    });
  },
  // Get list of user PDFs
  list: () => {
    console.log('Fetching PDF list...');
    return apiClient.get('/pdf/list');
  },
 
  get: (pdfUuid) => {
    console.log('Fetching PDF details:', pdfUuid); 
    return apiClient.get(`/pdf/${pdfUuid}`);
  },
  // Get PDF file for viewing
  getFile: (pdfUuid) => {
    console.log('Fetching PDF file:', pdfUuid); 
    return apiClient.get(`/pdf/${pdfUuid}/file`, {
      responseType: 'blob', // blob response for file download
    });
  },
  // Update PDF details
  update: (pdfUuid, updatedData) => {
    console.log('Updating PDF:', pdfUuid); 
    return apiClient.put(`/pdf/${pdfUuid}`, updatedData);
  },
  
  delete: (pdfUuid) => {
    console.log('Deleting PDF:', pdfUuid); 
    return apiClient.delete(`/pdf/${pdfUuid}`);
  },
};


export const highlightAPI = {
  // Create new highlight/annotation
  create: (highlightData) => {
    console.log('Creating highlight...'); 
    return apiClient.post('/highlight', highlightData);
  },
  // Get all highlights for a PDF
  getByPDF: (pdfUuid) => {
    console.log('Fetching highlights for PDF:', pdfUuid); 
    return apiClient.get(`/highlight/pdf/${pdfUuid}`);
  },
  // Get highlights for specific page
  getByPage: (pdfUuid, pageNum) => {
    console.log(`Fetching page ${pageNum} highlights for PDF:`, pdfUuid); 
    return apiClient.get(`/highlight/pdf/${pdfUuid}/page/${pageNum}`);
  },
  // Get specific highlight
  get: (highlightUuid) => {
    console.log('Fetching highlight:', highlightUuid);
    return apiClient.get(`/highlight/${highlightUuid}`);
  },
  // Update highlight
  update: (highlightUuid, updateData) => {
    console.log('Updating highlight:', highlightUuid); 
    return apiClient.put(`/highlight/${highlightUuid}`, updateData);
  },
  // Delete single highlight
  delete: (highlightUuid) => {
    console.log('Deleting highlight:', highlightUuid); 
    return apiClient.delete(`/highlight/${highlightUuid}`);
  },
  // Delete all highlights for a PDF
  deleteAllForPDF: (pdfUuid) => {
    console.log('Deleting all highlights for PDF:', pdfUuid); 
    return apiClient.delete(`/highlight/pdf/${pdfUuid}`);
  },
  // Search highlights
  search: (searchQuery, pdfUuid = null) => {
    console.log('Searching highlights:', searchQuery); 
    const queryParams = pdfUuid ? { pdfUuid } : {};
    return apiClient.get(`/highlight/search/${searchQuery}`, { params: queryParams });
  },
};


export default apiClient;
