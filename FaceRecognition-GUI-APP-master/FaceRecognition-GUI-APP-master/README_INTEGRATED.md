# 🎭 Integrated Face Recognition System

A comprehensive face recognition system that combines a modern React frontend with a powerful Python backend, featuring multiple dashboard interfaces for different user roles.

## 🌟 Features

### Frontend (React + TypeScript)
- **Modern UI/UX**: Beautiful, responsive design with Tailwind CSS
- **Multi-Role Dashboards**: Admin, Teacher, and Student interfaces
- **Real-time Updates**: Live system monitoring and status updates
- **Face Recognition Integration**: Seamless camera integration and face detection
- **User Management**: Add, manage, and train users for face recognition
- **Attendance Tracking**: Mark attendance using face recognition

### Backend (Python + Flask)
- **Face Detection & Recognition**: OpenCV-based face detection and LBPH recognition
- **RESTful API**: Complete API for frontend-backend communication
- **User Management**: Add users, capture face data, train models
- **Real-time Processing**: Live face recognition and attendance marking
- **System Monitoring**: Performance metrics and health monitoring

## 🚀 Quick Start

### Option 1: One-Click Launch (Recommended)
```bash
# Run the integrated launcher
launch_integrated_system.bat
```

This will:
1. Build the React frontend
2. Start the Python backend API
3. Launch the desktop GUI
4. Start system monitoring
5. Open the web interface

### Option 2: Manual Setup

#### 1. Setup Python Backend
```bash
cd FaceRecognition-GUI-APP-master/FaceRecognition-GUI-APP-master

# Create virtual environment
python -m venv .venv
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the integrated API server
python integrated_api.py
```

#### 2. Setup React Frontend
```bash
cd "User Dashboard Design (2)"

# Install dependencies
npm install

# Build for production
npm run build

# Copy build files to backend
xcopy /E /I /Y "dist\*" "..\FaceRecognition-GUI-APP-master\FaceRecognition-GUI-APP-master\dist\"
```

#### 3. Start Desktop GUI (Optional)
```bash
cd FaceRecognition-GUI-APP-master/FaceRecognition-GUI-APP-master
python app-gui.py
```

## 🌐 Access Points

- **Web Interface**: http://localhost:5000
- **Desktop GUI**: Separate window (if launched)
- **System Monitor**: Separate window (if launched)

## 👥 User Roles & Dashboards

### 🛡️ Admin Dashboard
- System overview and health monitoring
- User management and analytics
- Platform statistics and metrics
- System alerts and notifications

### 👨‍🏫 Teacher Dashboard
- Course management and student tracking
- Face recognition system integration
- Attendance session management
- Live session monitoring
- Class reports and analytics

### 👨‍🎓 Student Dashboard
- Personal attendance tracking
- Course enrollment and progress
- Assignment submissions
- Grade tracking

## 🎯 Face Recognition Workflow

### 1. Add User
- Navigate to Face Recognition section
- Enter username and click "Add User"
- User directory and files are created automatically

### 2. Capture Face Data
- Select the user from dropdown
- Click "Capture Data" to start face capture
- Look at camera and follow instructions
- System captures 300 images for training

### 3. Train Model
- After capture completion, click "Train Model"
- System trains the LBPH face recognizer
- Training may take a few minutes

### 4. Start Recognition
- Click "Start Recognition" to begin face recognition
- System will identify the trained user
- Recognition results are displayed in real-time

### 5. Mark Attendance
- Use face recognition to automatically mark attendance
- System integrates with course management
- Attendance records are stored and tracked

## 🔧 API Endpoints

### System Status
- `GET /api/status` - Get system status
- `GET /api/users` - Get all users
- `POST /api/add_user` - Add new user

### Face Operations
- `POST /api/start_capture` - Start face capture
- `POST /api/train_model` - Train recognition model
- `POST /api/start_recognition` - Start face recognition
- `POST /api/stop_recognition` - Stop face recognition
- `POST /api/face_detect` - Detect faces in image
- `POST /api/recognize_face` - Recognize face in image

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/courses` - Get available courses
- `GET /api/attendance/sessions` - Get attendance sessions

## 📁 Project Structure

```
SIH/
├── FaceRecognition-GUI-APP-master/
│   └── FaceRecognition-GUI-APP-master/
│       ├── integrated_api.py          # Main API server
│       ├── app-gui.py                 # Desktop GUI
│       ├── simple_dashboard.py        # System monitor
│       ├── requirements.txt           # Python dependencies
│       ├── data/                      # Face data storage
│       │   ├── classifiers/           # Trained models
│       │   └── [user_folders]/        # User face images
│       └── dist/                      # React build output
└── User Dashboard Design (2)/
    ├── src/
    │   ├── components/
    │   │   ├── AdminDashboard.tsx
    │   │   ├── TeacherDashboard.tsx
    │   │   ├── StudentDashboard.tsx
    │   │   └── FaceRecognitionIntegration.tsx
    │   └── App.tsx
    ├── package.json
    └── vite.config.ts
```

## 🛠️ Technical Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Component library
- **Lucide React** - Icons
- **Framer Motion** - Animations
- **Vite** - Build tool

### Backend
- **Python 3.13** - Runtime
- **Flask** - Web framework
- **OpenCV** - Computer vision
- **NumPy** - Numerical computing
- **Pillow** - Image processing
- **Flask-CORS** - Cross-origin requests

## 🔧 Configuration

### Environment Variables
- `FLASK_ENV` - Flask environment (development/production)
- `FLASK_DEBUG` - Debug mode (True/False)

### Camera Settings
- Default camera index: 0
- Face detection scale factor: 1.3
- Minimum neighbors: 5
- Image size: 100x100 pixels

## 🐛 Troubleshooting

### Common Issues

1. **Camera not working**
   - Check if camera is being used by another application
   - Try different camera index in code
   - Ensure camera permissions are granted

2. **Face recognition not accurate**
   - Ensure good lighting conditions
   - Capture more training images (300+)
   - Retrain the model with better quality images

3. **React build fails**
   - Check Node.js version (18+ recommended)
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall

4. **Python dependencies fail**
   - Ensure Python 3.13 is installed
   - Use virtual environment
   - Check OpenCV installation

### Performance Optimization

1. **Reduce camera check frequency** in dashboard
2. **Use lower resolution** for face detection
3. **Implement image compression** for storage
4. **Add caching** for frequently accessed data

## 📈 Future Enhancements

- [ ] Real-time video streaming
- [ ] Multiple face detection
- [ ] Emotion recognition
- [ ] Age and gender detection
- [ ] Mobile app integration
- [ ] Cloud deployment
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenCV community for computer vision tools
- React team for the amazing frontend framework
- Radix UI for beautiful components
- All contributors and testers

---

**🎉 Enjoy using the Integrated Face Recognition System!**

For support or questions, please open an issue in the repository.
