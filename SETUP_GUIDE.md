# IntelliAttend Setup Guide

This guide will help you set up the complete IntelliAttend system on your machine.

## 🚀 Quick Setup (Recommended)

### Step 1: Prerequisites
Ensure you have the following installed:
- **Node.js** (v16+) - [Download](https://nodejs.org/)
- **Python** (v3.8+) - [Download](https://python.org/)
- **MongoDB** (v4.4+) - [Download](https://mongodb.com/try/download/community)

### Step 2: Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd Intelliattend

# Install all dependencies
npm run install-all
```

### Step 3: Environment Configuration
1. Copy `config.env` to `.env`
2. Update the API keys in `.env`:
   - `GOOGLE_MAPS_API_KEY`: Your Google Maps API key
   - `GOOGLE_MEET_API_KEY`: Your Google Meet API key
   - `JWT_SECRET`: Generate a secure secret key

### Step 4: Start All Services
```bash
# Windows
start_all.bat

# Linux/Mac
chmod +x start_all.sh
./start_all.sh
```

### Step 5: Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Face Recognition API**: http://localhost:8000

## 🔧 Detailed Setup

### Backend Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp config.env .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB**
   ```bash
   # Windows
   mongod
   
   # Linux/Mac
   sudo systemctl start mongod
   ```

4. **Start Backend**
   ```bash
   npm run server
   ```

### Face Recognition API Setup

1. **Navigate to API Directory**
   ```bash
   cd face_recognition_api
   ```

2. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Start Face Recognition API**
   ```bash
   python app.py
   ```

### Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## 🐳 Docker Setup

### Prerequisites
- Docker and Docker Compose installed

### Quick Start with Docker
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Individual Service with Docker
```bash
# Build and run backend
docker build -f Dockerfile.backend -t intelliattend-backend .
docker run -p 5000:5000 intelliattend-backend

# Build and run face recognition API
cd face_recognition_api
docker build -t intelliattend-face-api .
docker run -p 8000:8000 intelliattend-face-api

# Build and run frontend
cd frontend
docker build -t intelliattend-frontend .
docker run -p 3000:80 intelliattend-frontend
```

## 🔑 API Keys Configuration

### Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Maps JavaScript API and Geocoding API
3. Create credentials (API Key)
4. Add the key to your `.env` file

### Google Meet API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Google Meet API
3. Create credentials (API Key)
4. Add the key to your `.env` file

## 🧪 Testing the Setup

### 1. Test Backend API
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

### 2. Test Face Recognition API
```bash
curl http://localhost:8000/status
```

Expected response:
```json
{
  "status": "online",
  "version": "1.0.0",
  "uptime": "running",
  "faces_loaded": 0
}
```

### 3. Test Frontend
Open http://localhost:5173 in your browser. You should see the IntelliAttend landing page.

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"

# Start MongoDB service
# Windows: net start MongoDB
# Linux: sudo systemctl start mongod
# Mac: brew services start mongodb-community
```

#### 2. Port Already in Use
```bash
# Find process using port
netstat -ano | findstr :5000

# Kill process (Windows)
taskkill /PID <PID> /F

# Kill process (Linux/Mac)
kill -9 <PID>
```

#### 3. Python Dependencies Error
```bash
# Upgrade pip
python -m pip install --upgrade pip

# Install dependencies with verbose output
pip install -r requirements.txt -v
```

#### 4. Node.js Dependencies Error
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 5. Face Recognition Not Working
- Ensure camera permissions are granted
- Check if OpenCV is properly installed
- Verify Python version compatibility

### Logs and Debugging

#### Backend Logs
```bash
# View backend logs
npm run server

# Or with debug mode
DEBUG=* npm run server
```

#### Face Recognition API Logs
```bash
# View face recognition logs
cd face_recognition_api
python app.py
```

#### Frontend Logs
```bash
# View frontend logs
cd frontend
npm run dev
```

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

## 🔒 Security Considerations

1. **Change Default Passwords**: Update all default passwords
2. **Secure API Keys**: Keep your API keys secure and don't commit them to version control
3. **HTTPS in Production**: Use HTTPS for production deployments
4. **Database Security**: Secure your MongoDB instance
5. **Regular Updates**: Keep all dependencies updated

## 📈 Performance Optimization

1. **Database Indexing**: Ensure proper database indexes
2. **Image Compression**: Optimize face images for faster processing
3. **Caching**: Implement Redis for session caching
4. **CDN**: Use CDN for static assets in production
5. **Load Balancing**: Use load balancers for high traffic

## 🚀 Production Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb://username:password@host:port/database
JWT_SECRET=your-super-secure-jwt-secret
GOOGLE_MAPS_API_KEY=your-production-maps-key
GOOGLE_MEET_API_KEY=your-production-meet-key
```

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Start production server
npm start
```

### Monitoring
- Set up application monitoring (e.g., PM2, New Relic)
- Configure log aggregation
- Set up health checks
- Monitor database performance

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Check GitHub issues for similar problems
4. Create a new issue with detailed information

## 🎉 Success!

Once everything is running, you should have:
- ✅ Backend API running on port 5000
- ✅ Face Recognition API running on port 8000
- ✅ Frontend application running on port 5173
- ✅ MongoDB database connected
- ✅ All services communicating properly

You can now start using IntelliAttend for your attendance management needs!
