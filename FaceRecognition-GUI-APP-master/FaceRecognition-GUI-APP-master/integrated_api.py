#!/usr/bin/env python3
"""
Integrated API Server for Face Recognition System
Combines React frontend serving with Face Recognition backend functionality
"""

from flask import Flask, render_template, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
import os
import subprocess
import json
import cv2
import base64
import numpy as np
from datetime import datetime
import threading
import time

app = Flask(__name__)
CORS(app)

# Global variables to track system state
system_status = {
    "is_running": False,
    "current_user": None,
    "captured_images": 0,
    "last_activity": None,
    "face_recognition_active": False
}

# Face recognition components
face_cascade = None
recognizer = None
current_recognizer = None

def initialize_face_recognition():
    """Initialize face recognition components."""
    global face_cascade, recognizer
    try:
        face_cascade = cv2.CascadeClassifier('./data/haarcascade_frontalface_default.xml')
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        return True
    except Exception as e:
        print(f"Error initializing face recognition: {e}")
        return False

# Initialize face recognition
initialize_face_recognition()

## NOTE: Frontend is served separately by Vite (npm run dev) or any static host.
## This Flask app only serves API routes under /api/*.

@app.route('/api/status')
def get_status():
    """Get system status."""
    return jsonify(system_status)

@app.route('/api/users')
def get_users():
    """Get all users."""
    try:
        with open("nameslist.txt", "r") as f:
            names = f.read().strip().split()
        return jsonify({"users": names})
    except FileNotFoundError:
        return jsonify({"users": []})

@app.route('/api/add_user', methods=['POST'])
def add_user():
    """Add a new user."""
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username or username == 'None':
        return jsonify({"success": False, "message": "Invalid username"})
    
    try:
        with open("nameslist.txt", "r") as f:
            existing_names = f.read().strip().split()
        
        if username in existing_names:
            return jsonify({"success": False, "message": "User already exists"})
        
        with open("nameslist.txt", "a") as f:
            f.write(f"{username} ")
        
        # Create user directory
        user_dir = f"./data/{username}"
        os.makedirs(user_dir, exist_ok=True)
        
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({"success": True, "message": f"User {username} added successfully"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/start_capture', methods=['POST'])
def start_capture():
    """Start face capture process."""
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        system_status["current_user"] = username
        system_status["captured_images"] = 0
        system_status["last_activity"] = datetime.now().isoformat()
        
        # Start capture process in background
        def capture_process():
            try:
                from create_dataset import start_capture
                count = start_capture(username)
                system_status["captured_images"] = count
            except Exception as e:
                print(f"Capture error: {e}")
        
        thread = threading.Thread(target=capture_process)
        thread.daemon = True
        thread.start()
        
        return jsonify({
            "success": True, 
            "message": f"Starting capture for {username}",
            "instructions": "Face capture process started. Please look at the camera and follow the instructions."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/train_model', methods=['POST'])
def train_model():
    """Train face recognition model."""
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        system_status["last_activity"] = datetime.now().isoformat()
        
        # Start training process in background
        def training_process():
            try:
                from create_classifier import train_classifer
                train_classifer(username)
                system_status["last_activity"] = datetime.now().isoformat()
            except Exception as e:
                print(f"Training error: {e}")
        
        thread = threading.Thread(target=training_process)
        thread.daemon = True
        thread.start()
        
        return jsonify({
            "success": True, 
            "message": f"Training model for {username}",
            "instructions": "Model training started. This may take a few minutes."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/start_recognition', methods=['POST'])
def start_recognition():
    """Start face recognition."""
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        # Check if classifier exists
        classifier_path = f"./data/classifiers/{username}_classifier.xml"
        if not os.path.exists(classifier_path):
            return jsonify({
                "success": False, 
                "message": f"Classifier for {username} not found. Please train the model first."
            })
        
        system_status["is_running"] = True
        system_status["face_recognition_active"] = True
        system_status["current_user"] = username
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({
            "success": True, 
            "message": f"Face recognition started for {username}",
            "instructions": "Face recognition is now active. Look at the camera to be identified."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/stop_recognition', methods=['POST'])
def stop_recognition():
    """Stop face recognition."""
    try:
        system_status["is_running"] = False
        system_status["face_recognition_active"] = False
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({"success": True, "message": "Face recognition stopped"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/face_detect', methods=['POST'])
def face_detect():
    """Detect faces in uploaded image."""
    try:
        data = request.get_json()
        image_data = data.get('image', '')
        
        if not image_data:
            return jsonify({"success": False, "message": "No image data provided"})
        
        # Decode base64 image
        image_bytes = base64.b64decode(image_data.split(',')[1])
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({"success": False, "message": "Invalid image data"})
        
        # Convert to grayscale for face detection
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)
        
        face_data = []
        for (x, y, w, h) in faces:
            face_data.append({
                "x": int(x),
                "y": int(y),
                "width": int(w),
                "height": int(h)
            })
        
        return jsonify({
            "success": True,
            "faces": face_data,
            "count": len(faces)
        })
        
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/recognize_face', methods=['POST'])
def recognize_face():
    """Recognize face in uploaded image."""
    try:
        data = request.get_json()
        image_data = data.get('image', '')
        username = data.get('username', '')
        
        if not image_data or not username:
            return jsonify({"success": False, "message": "Image data and username required"})
        
        # Check if classifier exists
        classifier_path = f"./data/classifiers/{username}_classifier.xml"
        if not os.path.exists(classifier_path):
            return jsonify({"success": False, "message": "Classifier not found"})
        
        # Load recognizer
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.read(classifier_path)
        
        # Decode base64 image
        image_bytes = base64.b64decode(image_data.split(',')[1])
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({"success": False, "message": "Invalid image data"})
        
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)
        
        if len(faces) == 0:
            return jsonify({"success": False, "message": "No faces detected"})
        
        # Recognize the first face
        (x, y, w, h) = faces[0]
        roi_gray = gray[y:y+h, x:x+w]
        
        id, confidence = recognizer.predict(roi_gray)
        confidence = 100 - int(confidence)
        
        if confidence > 50:
            return jsonify({
                "success": True,
                "recognized": True,
                "confidence": confidence,
                "message": f"Recognized as {username} with {confidence}% confidence"
            })
        else:
            return jsonify({
                "success": True,
                "recognized": False,
                "confidence": confidence,
                "message": "Face not recognized"
            })
        
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/attendance/mark', methods=['POST'])
def mark_attendance():
    """Mark attendance using face recognition."""
    try:
        data = request.get_json()
        username = data.get('username', '')
        course_id = data.get('course_id', '')
        session_id = data.get('session_id', '')
        
        if not username or not course_id:
            return jsonify({"success": False, "message": "Username and course ID required"})
        
        # Here you would integrate with your attendance system
        # For now, we'll just return success
        
        attendance_record = {
            "user": username,
            "course_id": course_id,
            "session_id": session_id,
            "timestamp": datetime.now().isoformat(),
            "method": "face_recognition"
        }
        
        # Save attendance record (implement your storage logic here)
        
        return jsonify({
            "success": True,
            "message": f"Attendance marked for {username}",
            "attendance": attendance_record
        })
        
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/courses')
def get_courses():
    """Get available courses."""
    # Mock data - replace with your actual course data
    courses = [
        {
            "id": "CS101",
            "name": "Computer Science Fundamentals",
            "instructor": "Dr. Smith",
            "students": 45,
            "schedule": "MWF 10:00-11:30 AM"
        },
        {
            "id": "MATH201",
            "name": "Calculus II",
            "instructor": "Prof. Johnson",
            "students": 32,
            "schedule": "TTh 2:00-3:30 PM"
        }
    ]
    return jsonify({"courses": courses})

@app.route('/api/attendance/sessions')
def get_attendance_sessions():
    """Get attendance sessions."""
    # Mock data - replace with your actual session data
    sessions = [
        {
            "id": "session_001",
            "course_id": "CS101",
            "date": "2024-01-15",
            "start_time": "10:00 AM",
            "end_time": "11:30 AM",
            "status": "active",
            "attendance_count": 42
        }
    ]
    return jsonify({"sessions": sessions})

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    os.makedirs('templates', exist_ok=True)
    
    # Create fallback HTML template
    fallback_html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Face Recognition System - Integrated Dashboard</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #263942 0%, #4a6741 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .content {
            padding: 30px;
        }
        .status {
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 15px;
            background: #d1ecf1;
            color: #0c5460;
            border: 1px solid #bee5eb;
        }
        .btn {
            background: #263942;
            color: white;
            padding: 12px 25px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            margin: 5px;
        }
        .btn:hover {
            background: #1a2a32;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎭 Face Recognition System - Integrated Dashboard</h1>
            <p>Advanced AI-powered face detection and recognition with React frontend</p>
        </div>
        
        <div class="content">
            <div class="status" id="status">
                Loading system status...
            </div>
            
            <h2>System Features</h2>
            <ul>
                <li>✅ React-based Modern UI</li>
                <li>✅ Face Detection & Recognition</li>
                <li>✅ User Management System</li>
                <li>✅ Attendance Tracking</li>
                <li>✅ Real-time Monitoring</li>
                <li>✅ Multi-role Dashboards</li>
            </ul>
            
            <h2>Quick Actions</h2>
            <button class="btn" onclick="checkStatus()">Check Status</button>
            <button class="btn" onclick="openReactApp()">Open React App</button>
            <button class="btn" onclick="openDesktopGUI()">Open Desktop GUI</button>
        </div>
    </div>

    <script>
        function checkStatus() {
            fetch('/api/status')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('status').innerHTML = 
                        'System Status: ' + (data.is_running ? 'Running' : 'Stopped') + 
                        '<br>Current User: ' + (data.current_user || 'None') +
                        '<br>Last Activity: ' + (data.last_activity || 'None');
                });
        }
        
        function openReactApp() {
            window.open('/', '_blank');
        }
        
        function openDesktopGUI() {
            alert('Desktop GUI should be running separately. Check your taskbar for the Face Recognition application.');
        }
        
        // Check status on load
        checkStatus();
    </script>
</body>
</html>'''
    
    with open('templates/fallback.html', 'w', encoding='utf-8') as f:
        f.write(fallback_html)
    
    print("🚀 Starting Integrated Face Recognition System...")
    print("📱 React Frontend: http://localhost:5000")
    print("🖥️  Desktop GUI: Run 'python app-gui.py' in another terminal")
    print("🔄 Press Ctrl+C to stop the server")
    
    app.run(debug=True, host='127.0.0.1', port=5000)
