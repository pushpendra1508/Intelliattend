# IntelliAttend - Intelligent Attendance Management System

A comprehensive attendance management system that combines face recognition, GPS location tracking, and Google Meet integration for educational institutions.

## 🚀 Features

### Core Features
- **Face Recognition Attendance**: Mark attendance using facial recognition technology
- **GPS Location Verification**: Ensure students are physically present at the correct location
- **Google Meet Integration**: Support for online and hybrid classes
- **Real-time Monitoring**: Live session monitoring and attendance tracking
- **Multi-role Support**: Student, Teacher, and Admin dashboards
- **Comprehensive Reporting**: Detailed attendance reports and analytics

### Technical Features
- **Modern Frontend**: React + TypeScript + Tailwind CSS
- **Robust Backend**: Node.js + Express.js + MongoDB
- **Face Recognition API**: Python + OpenCV + face_recognition library
- **Real-time Communication**: Socket.io for live updates
- **Secure Authentication**: JWT-based authentication
- **RESTful APIs**: Well-structured API endpoints

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.8 or higher) - [Download](https://python.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Intelliattend
```

### 2. Install Dependencies

#### Backend Dependencies
```bash
npm install
```

#### Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

#### Face Recognition API Dependencies
```bash
cd face_recognition_api
pip install -r requirements.txt
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/intelliattend

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Google APIs
GOOGLE_MAPS_API_KEY=AIzaSyAE-oDflF3zlg6OeZLWEqXX7tIGEgdInmw
GOOGLE_MEET_API_KEY=AIzaSyB2T3U9Pj_sVKO373orHNkrntk_orPWCM0

# Face Recognition API
FACE_RECOGNITION_API_URL=http://localhost:8000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🚀 Quick Start

### Option 1: Start All Services (Recommended)
```bash
# Windows
start_all.bat

# Linux/Mac
chmod +x start_all.sh
./start_all.sh
```

### Option 2: Start Services Individually

#### 1. Start MongoDB
```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
```

#### 2. Start Face Recognition API
```bash
# Windows
start_face_recognition.bat

# Linux/Mac
cd face_recognition_api
python app.py
```

#### 3. Start Backend API
```bash
# Windows
start_backend.bat

# Linux/Mac
npm run server
```

#### 4. Start Frontend
```bash
# Windows
start_frontend.bat

# Linux/Mac
cd frontend
npm run dev
```

## 🌐 Access Points

Once all services are running, you can access:

- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Face Recognition API**: http://localhost:8000
- **API Health Check**: http://localhost:5000/api/health

## 📱 Usage Guide

### For Students
1. **Register/Login**: Create an account or login with existing credentials
2. **Face Registration**: Register your face for attendance verification
3. **View Sessions**: Browse available sessions and enroll
4. **Mark Attendance**: Use the camera to mark attendance during sessions
5. **View Reports**: Check your attendance history and statistics

### For Teachers
1. **Create Sessions**: Set up new class sessions with location and timing
2. **Manage Students**: View enrolled students and their attendance
3. **Monitor Sessions**: Real-time monitoring of active sessions
4. **Generate Reports**: Create detailed attendance reports
5. **Google Meet Integration**: Create online meeting links for virtual classes

### For Administrators
1. **User Management**: Manage students, teachers, and other admins
2. **System Overview**: View system statistics and health
3. **Session Management**: Oversee all sessions and attendance
4. **Reports & Analytics**: Comprehensive reporting and analytics
5. **System Settings**: Configure system-wide settings

## 🔧 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Session Endpoints
- `GET /api/sessions` - Get all sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session by ID
- `PUT /api/sessions/:id` - Update session
- `DELETE /api/sessions/:id` - Delete session
- `POST /api/sessions/:id/enroll` - Enroll in session
- `POST /api/sessions/:id/start` - Start session
- `POST /api/sessions/:id/end` - End session

### Attendance Endpoints
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/session/:sessionId` - Get session attendance
- `GET /api/attendance/student/:studentId` - Get student attendance
- `GET /api/attendance/my-attendance` - Get my attendance
- `PUT /api/attendance/:id` - Update attendance
- `DELETE /api/attendance/:id` - Delete attendance

### Face Recognition Endpoints
- `POST /api/face-recognition/register-face` - Register face
- `POST /api/face-recognition/recognize` - Recognize face
- `POST /api/face-recognition/verify-attendance` - Verify attendance
- `GET /api/face-recognition/status` - Check service status

### Location Endpoints
- `POST /api/location/verify` - Verify location
- `POST /api/location/geocode` - Convert coordinates to address
- `POST /api/location/reverse-geocode` - Convert address to coordinates

### Google Meet Endpoints
- `POST /api/meet/create-meeting` - Create meeting
- `POST /api/meet/join-meeting` - Join meeting
- `GET /api/meet/meeting-status/:meetingId` - Get meeting status
- `POST /api/meet/end-meeting` - End meeting

## 🏗️ Project Structure

```
Intelliattend/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   └── ...
│   └── package.json
├── face_recognition_api/    # Python face recognition API
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   └── ...
├── models/                 # MongoDB models
├── routes/                 # Express.js routes
├── middleware/             # Express.js middleware
├── utils/                  # Utility functions
├── server.js              # Main server file
├── package.json           # Node.js dependencies
└── README.md
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for password security
- **Input Validation**: Comprehensive input validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Cross-origin resource sharing protection
- **Helmet Security**: Security headers and protection

## 🧪 Testing

### Backend Testing
```bash
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Face Recognition API Testing
```bash
cd face_recognition_api
python -m pytest
```

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Start production server
npm start
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - Frontend framework
- [Express.js](https://expressjs.com/) - Backend framework
- [MongoDB](https://mongodb.com/) - Database
- [OpenCV](https://opencv.org/) - Computer vision library
- [face_recognition](https://github.com/ageitgey/face_recognition) - Face recognition library
- [Google Maps API](https://developers.google.com/maps) - Location services
- [Google Meet API](https://developers.google.com/meet) - Video conferencing

## 📊 System Requirements

### Minimum Requirements
- **RAM**: 4GB
- **Storage**: 2GB free space
- **CPU**: Dual-core processor
- **OS**: Windows 10, macOS 10.14, or Ubuntu 18.04

### Recommended Requirements
- **RAM**: 8GB or more
- **Storage**: 5GB free space
- **CPU**: Quad-core processor
- **OS**: Windows 11, macOS 12, or Ubuntu 20.04

---

**IntelliAttend** - Making attendance management intelligent, secure, and efficient! 🎓✨
