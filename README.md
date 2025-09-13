# PDF Annotator - Full Stack Application

A comprehensive full-stack web application that allows users to upload PDF files, highlight text, and persist annotations for later viewing. Built with React frontend and Node.js/Express backend with MongoDB database.

## 🚀 Features

### Core Features
- **User Authentication**: Secure registration and login with JWT tokens
- **PDF Upload & Management**: Upload, view, rename, and delete PDF files
- **Text Highlighting**: Select and highlight text across PDF pages
- **Persistent Annotations**: Save highlights with optional notes to MongoDB
- **Highlight Restoration**: Automatically reload saved highlights when opening PDFs
- **User Library**: Personal dashboard showing all uploaded PDFs
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Technical Features
- **Secure File Storage**: PDFs stored locally on server with UUID identification
- **RESTful API**: Clean API design with proper error handling
- **Real-time Feedback**: Loading states and error messages
- **Cross-platform**: Works on Windows, Mac, and Linux

## 🏗️ Architecture Overview

### Backend (Node.js + Express)
```
backend/
├── models/           # MongoDB schemas (User, PDF, Highlight)
├── routes/           # API endpoints (auth, pdf, highlight)
├── middleware/       # Authentication middleware
├── uploads/          # PDF file storage directory
└── server.js         # Main server file
```

### Frontend (React)
```
frontend/
├── src/
│   ├── components/   # Reusable UI components
│   ├── contexts/     # React Context (Authentication)
│   ├── pages/        # Main pages (Dashboard, PDF Viewer)
│   ├── services/     # API communication layer
│   └── utils/        # Utility functions
```

### Database Schema
- **Users**: Authentication and profile data
- **PDFs**: File metadata with UUID references
- **Highlights**: Text selections with position and note data

## 🛠️ Technology Stack

### Frontend
- **React** 18.x - UI framework
- **React Router** - Navigation and routing
- **React PDF** - PDF rendering and text layer
- **Axios** - HTTP client for API calls
- **CSS3** - Responsive styling with flexbox/grid

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

## 📋 Prerequisites

Before running the application, ensure you have:

- **Node.js** (v16+ recommended) - [Download here](https://nodejs.org/)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community)
  - Or use MongoDB Atlas (cloud version)
- **Git** - [Download here](https://git-scm.com/)

## ⚡ Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pdf_annonator_fullStack
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Edit .env file with your settings
# MONGODB_URI=mongodb://localhost:27017/pdf_annotator
# JWT_SECRET=your_super_secure_jwt_secret_key_here
# PORT=5000

# Start MongoDB service (if using local MongoDB)
# Windows: net start MongoDB
# macOS: brew services start mongodb/brew/mongodb-community
# Linux: sudo systemctl start mongod

# Start the backend server
npm run dev
```

The backend will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

The frontend will start on `http://localhost:3000`

## 🔧 Environment Configuration

### Backend (.env)
```bash
MONGODB_URI=mongodb://localhost:27017/pdf_annotator
JWT_SECRET=pdf_annotator_jwt_secret_key_2023_development
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token
- `GET /api/auth/profile` - Get user profile

### PDF Management Endpoints
- `POST /api/pdf/upload` - Upload new PDF file
- `GET /api/pdf/list` - Get all user's PDFs
- `GET /api/pdf/:uuid` - Get PDF metadata
- `GET /api/pdf/:uuid/file` - Download PDF file
- `PUT /api/pdf/:uuid` - Update PDF title
- `DELETE /api/pdf/:uuid` - Delete PDF and associated highlights

### Highlight Endpoints
- `POST /api/highlight` - Create new highlight
- `GET /api/highlight/pdf/:pdfUuid` - Get all highlights for PDF
- `GET /api/highlight/pdf/:pdfUuid/page/:pageNumber` - Get page highlights
- `GET /api/highlight/:uuid` - Get specific highlight
- `PUT /api/highlight/:uuid` - Update highlight (color/note)
- `DELETE /api/highlight/:uuid` - Delete specific highlight
- `GET /api/highlight/search/:query` - Search highlights by text

## 🎯 Usage Guide

### Getting Started
1. **Register**: Create a new account on the registration page
2. **Login**: Sign in with your email and password
3. **Upload PDF**: Click "Upload PDF" on the dashboard
4. **Open PDF**: Click "Open" on any PDF card to view it

### Highlighting Text
1. **Select Text**: Click and drag to select text in the PDF
2. **Add Note**: Optionally add a note to your highlight
3. **Save**: Click "Save Highlight" to persist the annotation
4. **View Highlights**: Highlighted text appears with yellow background
5. **Delete**: Click on any highlight to remove it

### Managing PDFs
- **Search**: Use the search bar to find specific PDFs
- **Rename**: Edit PDF titles (coming in future versions)
- **Delete**: Remove PDFs and all associated highlights
- **Navigate**: Use page controls and zoom features

## 🔐 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Stateless authentication with secure tokens
- **Request Validation**: Input sanitization and validation
- **File Type Checking**: Only PDF files allowed for upload
- **User Isolation**: Users can only access their own data
- **CORS Configuration**: Controlled cross-origin requests

## 📱 Browser Support

- **Chrome** (recommended)
- **Firefox**
- **Safari**
- **Edge**
- **Mobile browsers** (iOS Safari, Chrome Mobile)

## 🚦 Development

### Running in Development Mode

Backend:
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

Frontend:
```bash
cd frontend
npm start    # React development server with hot reload
```

### Building for Production

Frontend:
```bash
cd frontend
npm run build
```

Backend:
```bash
cd backend
npm start  # Production server
```

## 📂 Project Structure

```
pdf_annonator_fullStack/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── PDF.js
│   │   └── Highlight.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── pdf.js
│   │   └── highlight.js
│   ├── middleware/
│   │   └── auth.js
│   ├── uploads/          # PDF storage directory
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── ProtectedRoute.js
│   │   │   └── Auth.css
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Dashboard.css
│   │   │   ├── PDFViewer.js
│   │   │   └── PDFViewer.css
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── .env
│   └── package.json
└── README.md
```

## 🔧 Troubleshooting

### Common Issues

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check connection string in .env file
- Verify database permissions

**PDF Upload Fails**
- Check file size (max 50MB)
- Ensure uploads/ directory exists and has write permissions
- Verify file is a valid PDF

**Highlights Not Appearing**
- Refresh the page
- Check browser console for errors
- Ensure PDF loaded completely before highlighting

**Authentication Issues**
- Clear browser local storage
- Check JWT secret in backend .env
- Verify token expiration (24h default)

### Performance Tips
- Use moderate zoom levels for better highlighting accuracy
- Clear browser cache if experiencing issues
- Ensure stable internet connection for PDF uploads

## 🚀 Future Enhancements

### Planned Features
- **Search Functionality**: Full-text search within PDFs and annotations
- **Drawing Tools**: Freehand annotations, arrows, and shapes
- **Custom Notes**: Enhanced note-taking with rich text
- **Cloud Storage**: Integration with Google Drive/Dropbox
- **Collaboration**: Share PDFs with view/edit permissions
- **Export Options**: Export annotations to various formats
- **Mobile App**: Native iOS and Android applications

### Technical Improvements
- **Real-time Sync**: WebSocket support for live collaboration
- **Offline Support**: Service worker for offline functionality
- **Performance**: Lazy loading and pagination for large documents
- **Analytics**: Usage tracking and insights
- **Testing**: Comprehensive test suites

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For questions and support:
- Create an issue on GitHub
- Review the troubleshooting section
- Check the API documentation

---

**Built with ❤️ using React, Node.js, and MongoDB**
