#!/usr/bin/env python3
"""
Simple System Dashboard for Face Recognition System
Lightweight monitoring without continuous camera access.
"""

import tkinter as tk
from tkinter import ttk, messagebox
import threading
import time
import psutil
import os
import json
from datetime import datetime

class SimpleDashboard:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Face Recognition System - Simple Dashboard")
        self.root.geometry("600x500")
        self.root.configure(bg='#f0f0f0')
        
        self.monitoring = False
        self.setup_ui()
        
    def setup_ui(self):
        """Setup the user interface."""
        # Title
        title_frame = tk.Frame(self.root, bg='#263942', height=60)
        title_frame.pack(fill='x', padx=10, pady=5)
        title_frame.pack_propagate(False)
        
        title_label = tk.Label(title_frame, text="🎭 Face Recognition System - Simple Dashboard", 
                              font=('Arial', 14, 'bold'), fg='white', bg='#263942')
        title_label.pack(expand=True)
        
        # Main content frame
        main_frame = tk.Frame(self.root, bg='#f0f0f0')
        main_frame.pack(fill='both', expand=True, padx=10, pady=5)
        
        # System Status Section
        status_frame = tk.LabelFrame(main_frame, text="System Status", font=('Arial', 12, 'bold'))
        status_frame.pack(fill='x', pady=5)
        
        self.status_text = tk.Text(status_frame, height=6, width=70, font=('Consolas', 10))
        self.status_text.pack(fill='both', expand=True, padx=5, pady=5)
        
        # Control Buttons
        button_frame = tk.Frame(main_frame, bg='#f0f0f0')
        button_frame.pack(fill='x', pady=5)
        
        self.start_btn = tk.Button(button_frame, text="Start Monitoring", command=self.start_monitoring,
                                  bg='#4CAF50', fg='white', font=('Arial', 10, 'bold'))
        self.start_btn.pack(side='left', padx=5)
        
        self.stop_btn = tk.Button(button_frame, text="Stop Monitoring", command=self.stop_monitoring,
                                 bg='#f44336', fg='white', font=('Arial', 10, 'bold'), state='disabled')
        self.stop_btn.pack(side='left', padx=5)
        
        self.refresh_btn = tk.Button(button_frame, text="Refresh Status", command=self.refresh_status,
                                    bg='#2196F3', fg='white', font=('Arial', 10, 'bold'))
        self.refresh_btn.pack(side='left', padx=5)
        
        self.camera_btn = tk.Button(button_frame, text="Check Camera", command=self.check_camera_once,
                                   bg='#FF9800', fg='white', font=('Arial', 10, 'bold'))
        self.camera_btn.pack(side='left', padx=5)
        
        self.launch_web_btn = tk.Button(button_frame, text="Launch Web", command=self.launch_web,
                                       bg='#9C27B0', fg='white', font=('Arial', 10, 'bold'))
        self.launch_web_btn.pack(side='left', padx=5)
        
        # Performance Metrics
        metrics_frame = tk.LabelFrame(main_frame, text="Performance Metrics", font=('Arial', 12, 'bold'))
        metrics_frame.pack(fill='x', pady=5)
        
        self.metrics_text = tk.Text(metrics_frame, height=4, width=70, font=('Consolas', 10))
        self.metrics_text.pack(fill='both', expand=True, padx=5, pady=5)
        
        # Initial status check
        self.refresh_status()
        
    def get_system_status(self):
        """Get system status without camera check."""
        status = {
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'web_server': self.check_web_server(),
            'dependencies': self.check_dependencies(),
            'directories': self.check_directories(),
            'files': self.check_files(),
            'performance': self.get_performance_metrics()
        }
        return status
    
    def check_camera_once(self):
        """Check camera status once when requested."""
        try:
            import cv2
            cap = cv2.VideoCapture(0)
            if cap.isOpened():
                ret, frame = cap.read()
                cap.release()
                if ret:
                    messagebox.showinfo("Camera Check", "Camera is working properly!")
                else:
                    messagebox.showerror("Camera Check", "Camera cannot read frames")
            else:
                messagebox.showerror("Camera Check", "Cannot open camera")
        except Exception as e:
            messagebox.showerror("Camera Check", f"Camera error: {str(e)}")
    
    def check_web_server(self):
        """Check web server status."""
        try:
            import requests
            response = requests.get('http://localhost:5000', timeout=5)
            return {'status': 'OK', 'message': f'Web server responding (Status: {response.status_code})'}
        except requests.exceptions.ConnectionError:
            return {'status': 'ERROR', 'message': 'Web server not responding'}
        except Exception as e:
            return {'status': 'ERROR', 'message': f'Web server error: {str(e)}'}
    
    def check_dependencies(self):
        """Check dependencies."""
        deps = ['cv2', 'numpy', 'PIL', 'flask', 'mtcnn']
        results = {}
        for dep in deps:
            try:
                __import__(dep)
                results[dep] = 'OK'
            except ImportError:
                results[dep] = 'MISSING'
        return results
    
    def check_directories(self):
        """Check required directories."""
        dirs = ['data', 'data/classifiers', 'templates', 'logs']
        results = {}
        for dir_name in dirs:
            results[dir_name] = 'EXISTS' if os.path.exists(dir_name) else 'MISSING'
        return results
    
    def check_files(self):
        """Check critical files."""
        files = ['app-gui.py', 'web_app.py', 'Detector.py', 'requirements.txt']
        results = {}
        for file_name in files:
            results[file_name] = 'EXISTS' if os.path.exists(file_name) else 'MISSING'
        return results
    
    def get_performance_metrics(self):
        """Get system performance metrics."""
        return {
            'cpu_percent': psutil.cpu_percent(),
            'memory_percent': psutil.virtual_memory().percent,
            'disk_percent': psutil.disk_usage('.').percent,
            'python_version': f"{psutil.sys.version_info.major}.{psutil.sys.version_info.minor}.{psutil.sys.version_info.micro}"
        }
    
    def refresh_status(self):
        """Refresh system status display."""
        status = self.get_system_status()
        
        # Clear and update status text
        self.status_text.delete(1.0, tk.END)
        
        status_text = f"""System Status - {status['timestamp']}
{'='*50}

Web Server: {status['web_server']['status']} - {status['web_server']['message']}

Dependencies:
"""
        for dep, status_val in status['dependencies'].items():
            status_text += f"  {dep}: {status_val}\n"
        
        status_text += "\nDirectories:\n"
        for dir_name, status_val in status['directories'].items():
            status_text += f"  {dir_name}: {status_val}\n"
        
        status_text += "\nFiles:\n"
        for file_name, status_val in status['files'].items():
            status_text += f"  {file_name}: {status_val}\n"
        
        self.status_text.insert(1.0, status_text)
        
        # Update performance metrics
        self.update_performance_metrics(status['performance'])
    
    def update_performance_metrics(self, perf):
        """Update performance metrics display."""
        self.metrics_text.delete(1.0, tk.END)
        metrics_text = f"""Performance Metrics - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
{'='*50}

CPU Usage: {perf['cpu_percent']:.1f}%
Memory Usage: {perf['memory_percent']:.1f}%
Disk Usage: {perf['disk_percent']:.1f}%
Python Version: {perf['python_version']}

System Health: {'GOOD' if perf['cpu_percent'] < 80 and perf['memory_percent'] < 80 else 'WARNING'}
"""
        self.metrics_text.insert(1.0, metrics_text)
    
    def start_monitoring(self):
        """Start continuous monitoring."""
        self.monitoring = True
        self.start_btn.config(state='disabled')
        self.stop_btn.config(state='normal')
        
        # Start monitoring thread
        self.monitor_thread = threading.Thread(target=self.monitor_loop, daemon=True)
        self.monitor_thread.start()
    
    def stop_monitoring(self):
        """Stop continuous monitoring."""
        self.monitoring = False
        self.start_btn.config(state='normal')
        self.stop_btn.config(state='disabled')
    
    def monitor_loop(self):
        """Continuous monitoring loop - only performance metrics."""
        while self.monitoring:
            perf = self.get_performance_metrics()
            self.update_performance_metrics(perf)
            time.sleep(10)  # Update every 10 seconds
    
    def launch_web(self):
        """Launch web interface."""
        try:
            import webbrowser
            webbrowser.open('http://localhost:5000')
        except Exception as e:
            messagebox.showerror("Error", f"Could not launch web interface: {str(e)}")
    
    def run(self):
        """Run the dashboard."""
        self.root.mainloop()

def main():
    """Main function."""
    dashboard = SimpleDashboard()
    dashboard.run()

if __name__ == "__main__":
    main()
