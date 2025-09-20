from flask import Flask, render_template, request, jsonify, send_file
import os
import subprocess
import json
from datetime import datetime

app = Flask(__name__)

# Global variables to track system state
system_status = {
    "is_running": False,
    "current_user": None,
    "captured_images": 0,
    "last_activity": None
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/status')
def get_status():
    return jsonify(system_status)

@app.route('/api/users')
def get_users():
    try:
        with open("nameslist.txt", "r") as f:
            names = f.read().strip().split()
        return jsonify({"users": names})
    except FileNotFoundError:
        return jsonify({"users": []})

@app.route('/api/add_user', methods=['POST'])
def add_user():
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
        
        return jsonify({"success": True, "message": f"User {username} added successfully"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/start_capture', methods=['POST'])
def start_capture():
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        # Update system status
        system_status["current_user"] = username
        system_status["captured_images"] = 0
        system_status["last_activity"] = datetime.now().isoformat()
        
        # Start capture process (this would need to be implemented)
        return jsonify({
            "success": True, 
            "message": f"Starting capture for {username}. Please use the GUI for actual capture.",
            "instructions": "Use the desktop GUI application to capture 300 images, then return here to train the model."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/train_model', methods=['POST'])
def train_model():
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        # Update system status
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({
            "success": True, 
            "message": f"Training model for {username}. Please use the GUI for actual training.",
            "instructions": "Use the desktop GUI application to train the model, then return here for recognition."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/start_recognition', methods=['POST'])
def start_recognition():
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({"success": False, "message": "Username required"})
    
    try:
        # Update system status
        system_status["is_running"] = True
        system_status["current_user"] = username
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({
            "success": True, 
            "message": f"Starting recognition for {username}. Please use the GUI for actual recognition.",
            "instructions": "Use the desktop GUI application for face recognition. The webcam window will open."
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

@app.route('/api/stop_recognition', methods=['POST'])
def stop_recognition():
    try:
        system_status["is_running"] = False
        system_status["last_activity"] = datetime.now().isoformat()
        
        return jsonify({"success": True, "message": "Recognition stopped"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    os.makedirs('templates', exist_ok=True)
    
    # Create the HTML template
    html_template = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Face Recognition System</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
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
        .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
        }
        .content {
            padding: 30px;
        }
        .section {
            margin-bottom: 30px;
            padding: 20px;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            background: #f9f9f9;
        }
        .section h3 {
            margin-top: 0;
            color: #263942;
            border-bottom: 2px solid #263942;
            padding-bottom: 10px;
        }
        .form-group {
            margin-bottom: 15px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
            color: #333;
        }
        input[type="text"], select {
            width: 100%;
            padding: 12px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 16px;
            box-sizing: border-box;
        }
        button {
            background: #263942;
            color: white;
            padding: 12px 25px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            margin-right: 10px;
            margin-bottom: 10px;
            transition: background 0.3s;
        }
        button:hover {
            background: #1a2a32;
        }
        button:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        .status {
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 15px;
        }
        .status.success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .status.error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .status.info {
            background: #d1ecf1;
            color: #0c5460;
            border: 1px solid #bee5eb;
        }
        .users-list {
            max-height: 200px;
            overflow-y: auto;
            border: 1px solid #ddd;
            border-radius: 5px;
            padding: 10px;
            background: white;
        }
        .user-item {
            padding: 8px;
            border-bottom: 1px solid #eee;
            cursor: pointer;
        }
        .user-item:hover {
            background: #f0f0f0;
        }
        .user-item:last-child {
            border-bottom: none;
        }
        .instructions {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            color: #856404;
            padding: 15px;
            border-radius: 5px;
            margin-top: 15px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎭 Face Recognition System</h1>
            <p>Advanced AI-powered face detection and recognition</p>
        </div>
        
        <div class="content">
            <!-- System Status -->
            <div class="section">
                <h3>📊 System Status</h3>
                <div id="status" class="status info">Loading system status...</div>
                <button onclick="updateStatus()">🔄 Refresh Status</button>
            </div>

            <!-- Add User -->
            <div class="section">
                <h3>👤 Add New User</h3>
                <div class="form-group">
                    <label for="newUsername">Username:</label>
                    <input type="text" id="newUsername" placeholder="Enter username">
                </div>
                <button onclick="addUser()">➕ Add User</button>
                <div id="addUserResult"></div>
            </div>

            <!-- User Management -->
            <div class="section">
                <h3>👥 Existing Users</h3>
                <div id="usersList" class="users-list">Loading users...</div>
                <button onclick="loadUsers()">🔄 Refresh Users</button>
            </div>

            <!-- Face Operations -->
            <div class="section">
                <h3>📸 Face Operations</h3>
                <div class="form-group">
                    <label for="selectedUser">Select User:</label>
                    <select id="selectedUser">
                        <option value="">Select a user...</option>
                    </select>
                </div>
                <button onclick="startCapture()">📷 Start Capture</button>
                <button onclick="trainModel()">🧠 Train Model</button>
                <button onclick="startRecognition()">👁️ Start Recognition</button>
                <button onclick="stopRecognition()">⏹️ Stop Recognition</button>
                <div id="operationResult"></div>
            </div>

            <!-- Instructions -->
            <div class="instructions">
                <h4>📋 Instructions:</h4>
                <ol>
                    <li><strong>Add User:</strong> Enter a username and click "Add User"</li>
                    <li><strong>Capture Data:</strong> Select a user and click "Start Capture" - use the desktop GUI to capture 300 images</li>
                    <li><strong>Train Model:</strong> After capturing, click "Train Model" - use the desktop GUI to train</li>
                    <li><strong>Recognition:</strong> Click "Start Recognition" - use the desktop GUI for face recognition</li>
                </ol>
                <p><strong>Note:</strong> This web interface manages users and provides instructions. The actual face operations are performed through the desktop GUI application.</p>
            </div>
        </div>
    </div>

    <script>
        // Load initial data
        window.onload = function() {
            updateStatus();
            loadUsers();
        };

        function updateStatus() {
            fetch('/api/status')
                .then(response => response.json())
                .then(data => {
                    const statusDiv = document.getElementById('status');
                    const statusText = data.is_running ? 
                        `🟢 System Running - Current User: ${data.current_user || 'None'}` : 
                        '🔴 System Stopped';
                    const lastActivity = data.last_activity ? 
                        `Last Activity: ${new Date(data.last_activity).toLocaleString()}` : 
                        'No recent activity';
                    
                    statusDiv.innerHTML = `${statusText}<br>${lastActivity}`;
                    statusDiv.className = `status ${data.is_running ? 'success' : 'info'}`;
                })
                .catch(error => {
                    document.getElementById('status').innerHTML = '❌ Error loading status';
                    document.getElementById('status').className = 'status error';
                });
        }

        function loadUsers() {
            fetch('/api/users')
                .then(response => response.json())
                .then(data => {
                    const usersList = document.getElementById('usersList');
                    const selectUser = document.getElementById('selectedUser');
                    
                    if (data.users.length === 0) {
                        usersList.innerHTML = 'No users found. Add a user first.';
                        selectUser.innerHTML = '<option value="">No users available</option>';
                    } else {
                        usersList.innerHTML = data.users.map(user => 
                            `<div class="user-item" onclick="selectUser('${user}')">${user}</div>`
                        ).join('');
                        
                        selectUser.innerHTML = '<option value="">Select a user...</option>' + 
                            data.users.map(user => `<option value="${user}">${user}</option>`).join('');
                    }
                })
                .catch(error => {
                    document.getElementById('usersList').innerHTML = 'Error loading users';
                });
        }

        function selectUser(username) {
            document.getElementById('selectedUser').value = username;
        }

        function addUser() {
            const username = document.getElementById('newUsername').value.trim();
            if (!username) {
                showResult('addUserResult', 'Please enter a username', 'error');
                return;
            }

            fetch('/api/add_user', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: username})
            })
            .then(response => response.json())
            .then(data => {
                showResult('addUserResult', data.message, data.success ? 'success' : 'error');
                if (data.success) {
                    document.getElementById('newUsername').value = '';
                    loadUsers();
                }
            })
            .catch(error => {
                showResult('addUserResult', 'Error adding user', 'error');
            });
        }

        function startCapture() {
            const username = document.getElementById('selectedUser').value;
            if (!username) {
                showResult('operationResult', 'Please select a user', 'error');
                return;
            }

            performOperation('/api/start_capture', {username: username});
        }

        function trainModel() {
            const username = document.getElementById('selectedUser').value;
            if (!username) {
                showResult('operationResult', 'Please select a user', 'error');
                return;
            }

            performOperation('/api/train_model', {username: username});
        }

        function startRecognition() {
            const username = document.getElementById('selectedUser').value;
            if (!username) {
                showResult('operationResult', 'Please select a user', 'error');
                return;
            }

            performOperation('/api/start_recognition', {username: username});
        }

        function stopRecognition() {
            performOperation('/api/stop_recognition', {});
        }

        function performOperation(url, data) {
            fetch(url, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then(data => {
                showResult('operationResult', data.message, data.success ? 'success' : 'error');
                if (data.instructions) {
                    showResult('operationResult', data.message + '<br><br>' + data.instructions, data.success ? 'info' : 'error');
                }
                updateStatus();
            })
            .catch(error => {
                showResult('operationResult', 'Error performing operation', 'error');
            });
        }

        function showResult(elementId, message, type) {
            const element = document.getElementById(elementId);
            element.innerHTML = message;
            element.className = `status ${type}`;
        }
    </script>
</body>
</html>'''
    
    with open('templates/index.html', 'w', encoding='utf-8') as f:
        f.write(html_template)
    
    print("🌐 Starting Face Recognition Web Interface...")
    print("📱 Web Interface: http://localhost:5000")
    print("🖥️  Desktop GUI: Run 'python app-gui.py' in another terminal")
    print("🔄 Press Ctrl+C to stop the web server")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
