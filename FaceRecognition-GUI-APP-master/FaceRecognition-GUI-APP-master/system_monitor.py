#!/usr/bin/env python3
"""
System Monitor for Face Recognition System
Monitors system health, performance, and provides diagnostics.
"""

import os
import psutil
import time
import json
from datetime import datetime
import cv2

class SystemMonitor:
    def __init__(self):
        self.log_file = "logs/system_monitor.log"
        self.monitor_data = {}
        
    def log_message(self, message, level="INFO"):
        """Log a message with timestamp."""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        log_entry = f"[{timestamp}] [{level}] {message}\n"
        
        with open(self.log_file, "a") as f:
            f.write(log_entry)
        
        print(f"[{level}] {message}")
    
    def check_camera(self):
        """Check if camera is available."""
        try:
            cap = cv2.VideoCapture(0)
            if cap.isOpened():
                ret, frame = cap.read()
                cap.release()
                if ret:
                    return True, "Camera is working properly"
                else:
                    return False, "Camera opened but cannot read frames"
            else:
                return False, "Cannot open camera"
        except Exception as e:
            return False, f"Camera error: {str(e)}"
    
    def check_dependencies(self):
        """Check if all required dependencies are installed."""
        dependencies = {
            'opencv-python': 'cv2',
            'numpy': 'numpy',
            'PIL': 'PIL',
            'flask': 'flask',
            'mtcnn': 'mtcnn'
        }
        
        results = {}
        for dep_name, import_name in dependencies.items():
            try:
                __import__(import_name)
                results[dep_name] = True
            except ImportError:
                results[dep_name] = False
        
        return results
    
    def check_directories(self):
        """Check if all required directories exist."""
        required_dirs = [
            'data',
            'data/classifiers',
            'data/demo_users',
            'templates',
            'logs'
        ]
        
        results = {}
        for directory in required_dirs:
            results[directory] = os.path.exists(directory)
        
        return results
    
    def check_files(self):
        """Check if critical files exist."""
        critical_files = [
            'app-gui.py',
            'web_app.py',
            'Detector.py',
            'create_classifier.py',
            'create_dataset.py',
            'requirements.txt',
            'data/haarcascade_frontalface_default.xml'
        ]
        
        results = {}
        for file_path in critical_files:
            results[file_path] = os.path.exists(file_path)
        
        return results
    
    def get_system_info(self):
        """Get system information."""
        return {
            'cpu_percent': psutil.cpu_percent(),
            'memory_percent': psutil.virtual_memory().percent,
            'disk_percent': psutil.disk_usage('.').percent,
            'python_version': f"{psutil.sys.version_info.major}.{psutil.sys.version_info.minor}.{psutil.sys.version_info.micro}",
            'platform': psutil.sys.platform
        }
    
    def check_web_server(self):
        """Check if web server is running."""
        try:
            import requests
            response = requests.get('http://localhost:5000', timeout=5)
            return True, f"Web server responding (Status: {response.status_code})"
        except requests.exceptions.ConnectionError:
            return False, "Web server not responding"
        except Exception as e:
            return False, f"Web server error: {str(e)}"
    
    def run_full_diagnostic(self):
        """Run complete system diagnostic."""
        self.log_message("Starting full system diagnostic...")
        
        # System information
        sys_info = self.get_system_info()
        self.log_message(f"System Info: {json.dumps(sys_info, indent=2)}")
        
        # Camera check
        camera_ok, camera_msg = self.check_camera()
        self.log_message(f"Camera: {camera_msg}")
        
        # Dependencies check
        deps = self.check_dependencies()
        for dep, status in deps.items():
            status_msg = "OK" if status else "MISSING"
            self.log_message(f"Dependency {dep}: {status_msg}")
        
        # Directories check
        dirs = self.check_directories()
        for dir_name, status in dirs.items():
            status_msg = "EXISTS" if status else "MISSING"
            self.log_message(f"Directory {dir_name}: {status_msg}")
        
        # Files check
        files = self.check_files()
        for file_name, status in files.items():
            status_msg = "EXISTS" if status else "MISSING"
            self.log_message(f"File {file_name}: {status_msg}")
        
        # Web server check
        web_ok, web_msg = self.check_web_server()
        self.log_message(f"Web Server: {web_msg}")
        
        # Summary
        total_checks = len(deps) + len(dirs) + len(files) + 2  # +2 for camera and web
        passed_checks = sum(deps.values()) + sum(dirs.values()) + sum(files.values()) + int(camera_ok) + int(web_ok)
        
        self.log_message(f"Diagnostic complete: {passed_checks}/{total_checks} checks passed")
        
        return {
            'system_info': sys_info,
            'camera': {'status': camera_ok, 'message': camera_msg},
            'dependencies': deps,
            'directories': dirs,
            'files': files,
            'web_server': {'status': web_ok, 'message': web_msg},
            'summary': {'passed': passed_checks, 'total': total_checks}
        }
    
    def monitor_loop(self, interval=30):
        """Run continuous monitoring."""
        self.log_message(f"Starting continuous monitoring (interval: {interval}s)")
        
        try:
            while True:
                sys_info = self.get_system_info()
                
                # Log high resource usage
                if sys_info['cpu_percent'] > 80:
                    self.log_message(f"High CPU usage: {sys_info['cpu_percent']}%", "WARNING")
                
                if sys_info['memory_percent'] > 80:
                    self.log_message(f"High memory usage: {sys_info['memory_percent']}%", "WARNING")
                
                if sys_info['disk_percent'] > 90:
                    self.log_message(f"High disk usage: {sys_info['disk_percent']}%", "WARNING")
                
                time.sleep(interval)
                
        except KeyboardInterrupt:
            self.log_message("Monitoring stopped by user")
        except Exception as e:
            self.log_message(f"Monitoring error: {str(e)}", "ERROR")

def main():
    """Main function."""
    monitor = SystemMonitor()
    
    print("🔍 Face Recognition System Monitor")
    print("=" * 40)
    
    # Run full diagnostic
    results = monitor.run_full_diagnostic()
    
    # Print summary
    print("\n📊 System Status Summary:")
    print(f"Camera: {'✅' if results['camera']['status'] else '❌'}")
    print(f"Web Server: {'✅' if results['web_server']['status'] else '❌'}")
    print(f"Dependencies: {sum(results['dependencies'].values())}/{len(results['dependencies'])} OK")
    print(f"Directories: {sum(results['directories'].values())}/{len(results['directories'])} OK")
    print(f"Files: {sum(results['files'].values())}/{len(results['files'])} OK")
    print(f"Overall: {results['summary']['passed']}/{results['summary']['total']} checks passed")
    
    # Ask if user wants continuous monitoring
    choice = input("\nStart continuous monitoring? (y/n): ").lower()
    if choice == 'y':
        monitor.monitor_loop()

if __name__ == "__main__":
    main()
