#!/usr/bin/env python3
"""
Demo Setup Script for Face Recognition System
This script initializes the system with sample data and creates demo users.
"""

import os
import shutil
from pathlib import Path

def create_directories():
    """Create necessary directories for the system."""
    directories = [
        'data/classifiers',
        'data/demo_users',
        'templates',
        'logs'
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✅ Created directory: {directory}")

def create_demo_users():
    """Create demo users and initialize nameslist.txt."""
    demo_users = ['demo_user1', 'demo_user2', 'admin']
    
    # Create nameslist.txt with demo users
    with open('nameslist.txt', 'w') as f:
        f.write(' '.join(demo_users) + ' ')
    
    print(f"✅ Created demo users: {', '.join(demo_users)}")

def create_sample_classifier():
    """Create a sample classifier file for demo purposes."""
    # Create a minimal XML classifier file
    sample_classifier = '''<?xml version="1.0"?>
<opencv_storage>
<opencv_face_recognizer>
  <radius>1</radius>
  <neighbors>8</neighbors>
  <grid_x>8</grid_x>
  <grid_y>8</grid_y>
  <threshold>100.</threshold>
  <histograms type_id="opencv-matrix">
    <rows>0</rows>
    <cols>0</cols>
    <dt>f</dt>
    <data></data>
  </histograms>
  <labels type_id="opencv-matrix">
    <rows>0</rows>
    <cols>1</cols>
    <dt>i</dt>
    <data></data>
  </labels>
</opencv_face_recognizer>
</opencv_storage>'''
    
    # Create sample classifiers for demo users
    for user in ['demo_user1', 'demo_user2', 'admin']:
        classifier_path = f'data/classifiers/{user}_classifier.xml'
        with open(classifier_path, 'w') as f:
            f.write(sample_classifier)
        print(f"✅ Created sample classifier for {user}")

def create_system_log():
    """Create a system log file."""
    log_content = """# Face Recognition System Log
# This file tracks system activities and errors

[SYSTEM] Face Recognition System initialized
[SYSTEM] Demo setup completed
[SYSTEM] All directories created
[SYSTEM] Sample classifiers generated
"""
    
    with open('logs/system.log', 'w') as f:
        f.write(log_content)
    
    print("✅ Created system log file")

def create_user_guide():
    """Create a comprehensive user guide."""
    guide_content = """# Face Recognition System - User Guide

## Quick Start
1. **Add Users**: Use the web interface at http://localhost:5000
2. **Capture Data**: Use the desktop GUI to capture 300 face images
3. **Train Model**: Use the desktop GUI to train the classifier
4. **Test Recognition**: Use the desktop GUI for real-time recognition

## Web Interface Features
- **User Management**: Add, view, and manage users
- **System Status**: Monitor system health and activity
- **Operation Controls**: Start/stop face operations
- **Real-time Updates**: Live system status

## Desktop GUI Features
- **Sign Up**: Register new users
- **Capture Data**: Collect face images for training
- **Train Model**: Build face recognition classifiers
- **Face Recognition**: Real-time face detection and identification

## Troubleshooting
- **No Camera**: Check camera permissions and connections
- **Recognition Errors**: Ensure good lighting and clear face visibility
- **Training Issues**: Capture at least 300 clear images
- **Web Interface Issues**: Check if port 5000 is available

## System Requirements
- Windows 10/11
- Python 3.13+
- USB Webcam or built-in camera
- 4GB+ RAM recommended
- 2GB+ free storage

## Support
For technical issues, check the system logs in the 'logs' directory.
"""
    
    with open('USER_GUIDE.md', 'w') as f:
        f.write(guide_content)
    
    print("✅ Created user guide")

def main():
    """Main setup function."""
    print("🚀 Setting up Face Recognition System Demo...")
    print("=" * 50)
    
    try:
        create_directories()
        create_demo_users()
        create_sample_classifier()
        create_system_log()
        create_user_guide()
        
        print("=" * 50)
        print("🎉 Demo setup completed successfully!")
        print("\n📋 Next Steps:")
        print("1. Start the web interface: python web_app.py")
        print("2. Start the desktop GUI: python app-gui.py")
        print("3. Open browser: http://localhost:5000")
        print("4. Add your first user and start capturing data")
        
    except Exception as e:
        print(f"❌ Setup failed: {e}")
        return False
    
    return True

if __name__ == "__main__":
    main()
