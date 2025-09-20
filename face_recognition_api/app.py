from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import os
import pickle
import face_recognition
from datetime import datetime
import logging
import json

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global variables for face encodings and names
known_face_encodings = []
known_face_names = []
face_database = {}

# Load existing face data
def load_face_database():
    global face_database
    try:
        if os.path.exists('face_database.pkl'):
            with open('face_database.pkl', 'rb') as f:
                face_database = pickle.load(f)
            logger.info(f"Loaded {len(face_database)} faces from database")
    except Exception as e:
        logger.error(f"Error loading face database: {e}")
        face_database = {}

def save_face_database():
    try:
        with open('face_database.pkl', 'wb') as f:
            pickle.dump(face_database, f)
        logger.info("Face database saved successfully")
    except Exception as e:
        logger.error(f"Error saving face database: {e}")

def base64_to_image(base64_string):
    """Convert base64 string to OpenCV image"""
    try:
        # Remove data URL prefix if present
        if ',' in base64_string:
            base64_string = base64_string.split(',')[1]
        
        # Decode base64 string
        image_data = base64.b64decode(base64_string)
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return image
    except Exception as e:
        logger.error(f"Error converting base64 to image: {e}")
        return None

def image_to_base64(image):
    """Convert OpenCV image to base64 string"""
    try:
        _, buffer = cv2.imencode('.jpg', image)
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        return image_base64
    except Exception as e:
        logger.error(f"Error converting image to base64: {e}")
        return None

def detect_and_encode_face(image):
    """Detect face in image and return encoding"""
    try:
        # Convert BGR to RGB
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Find face locations
        face_locations = face_recognition.face_locations(rgb_image)
        
        if len(face_locations) == 0:
            return None, None
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(rgb_image, face_locations)
        
        if len(face_encodings) == 0:
            return None, None
        
        # Return the first face found
        return face_encodings[0], face_locations[0]
    except Exception as e:
        logger.error(f"Error detecting face: {e}")
        return None, None

@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    return jsonify({
        'status': 'online',
        'version': '1.0.0',
        'uptime': 'running',
        'faces_loaded': len(face_database)
    })

@app.route('/register-face', methods=['POST'])
def register_face():
    """Register a new face for recognition"""
    try:
        data = request.get_json()
        user_id = data.get('userId')
        image_base64 = data.get('image')
        name = data.get('name')
        
        if not all([user_id, image_base64, name]):
            return jsonify({
                'success': False,
                'message': 'Missing required fields: userId, image, name'
            }), 400
        
        # Convert base64 to image
        image = base64_to_image(image_base64)
        if image is None:
            return jsonify({
                'success': False,
                'message': 'Invalid image data'
            }), 400
        
        # Detect and encode face
        face_encoding, face_location = detect_and_encode_face(image)
        if face_encoding is None:
            return jsonify({
                'success': False,
                'message': 'No face detected in the image'
            }), 400
        
        # Store face data
        face_database[user_id] = {
            'name': name,
            'encoding': face_encoding,
            'face_location': face_location,
            'registered_at': datetime.now().isoformat()
        }
        
        # Save to disk
        save_face_database()
        
        # Calculate confidence (simplified)
        confidence = 0.95  # High confidence for registration
        
        return jsonify({
            'success': True,
            'message': 'Face registered successfully',
            'faceId': user_id,
            'faceEncoding': base64.b64encode(face_encoding.tobytes()).decode('utf-8'),
            'confidence': confidence
        })
        
    except Exception as e:
        logger.error(f"Error in register_face: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

@app.route('/recognize', methods=['POST'])
def recognize_face():
    """Recognize face from image"""
    try:
        data = request.get_json()
        image_base64 = data.get('image')
        session_id = data.get('sessionId')
        
        if not image_base64:
            return jsonify({
                'success': False,
                'message': 'Image is required'
            }), 400
        
        # Convert base64 to image
        image = base64_to_image(image_base64)
        if image is None:
            return jsonify({
                'success': False,
                'message': 'Invalid image data'
            }), 400
        
        # Detect and encode face
        face_encoding, face_location = detect_and_encode_face(image)
        if face_encoding is None:
            return jsonify({
                'success': False,
                'message': 'No face detected in the image'
            }), 400
        
        # Compare with known faces
        best_match = None
        best_distance = float('inf')
        
        for user_id, face_data in face_database.items():
            # Calculate face distance
            face_distance = face_recognition.face_distance([face_data['encoding']], face_encoding)[0]
            
            if face_distance < best_distance:
                best_distance = face_distance
                best_match = {
                    'userId': user_id,
                    'name': face_data['name'],
                    'distance': face_distance
                }
        
        # Determine if match is good enough (threshold: 0.6)
        if best_match and best_distance < 0.6:
            confidence = max(0, 1 - best_distance)
            
            # Draw rectangle around face for verification
            face_image = image.copy()
            top, right, bottom, left = face_location
            cv2.rectangle(face_image, (left, top), (right, bottom), (0, 255, 0), 2)
            
            return jsonify({
                'success': True,
                'message': 'Face recognized successfully',
                'userId': best_match['userId'],
                'name': best_match['name'],
                'confidence': confidence,
                'faceImage': image_to_base64(face_image)
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Face not recognized',
                'confidence': 0
            }), 400
        
    except Exception as e:
        logger.error(f"Error in recognize_face: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

@app.route('/verify-attendance', methods=['POST'])
def verify_attendance():
    """Verify attendance using face recognition"""
    try:
        data = request.get_json()
        image_base64 = data.get('image')
        session_id = data.get('sessionId')
        user_id = data.get('userId')
        location = data.get('location')
        
        if not all([image_base64, session_id, user_id]):
            return jsonify({
                'success': False,
                'message': 'Missing required fields: image, sessionId, userId'
            }), 400
        
        # Convert base64 to image
        image = base64_to_image(image_base64)
        if image is None:
            return jsonify({
                'success': False,
                'message': 'Invalid image data'
            }), 400
        
        # Detect and encode face
        face_encoding, face_location = detect_and_encode_face(image)
        if face_encoding is None:
            return jsonify({
                'success': False,
                'message': 'No face detected in the image'
            }), 400
        
        # Check if user is registered
        if user_id not in face_database:
            return jsonify({
                'success': False,
                'message': 'User not registered for face recognition'
            }), 400
        
        # Verify face matches registered user
        stored_encoding = face_database[user_id]['encoding']
        face_distance = face_recognition.face_distance([stored_encoding], face_encoding)[0]
        
        # Determine if match is good enough (threshold: 0.6)
        if face_distance < 0.6:
            confidence = max(0, 1 - face_distance)
            
            # Draw rectangle around face for verification
            face_image = image.copy()
            top, right, bottom, left = face_location
            cv2.rectangle(face_image, (left, top), (right, bottom), (0, 255, 0), 2)
            
            return jsonify({
                'success': True,
                'message': 'Attendance verified successfully',
                'confidence': confidence,
                'faceImage': image_to_base64(face_image),
                'location': location
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Face verification failed - face does not match registered user',
                'confidence': max(0, 1 - face_distance)
            }), 400
        
    except Exception as e:
        logger.error(f"Error in verify_attendance: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

@app.route('/list-faces', methods=['GET'])
def list_faces():
    """List all registered faces"""
    try:
        faces = []
        for user_id, face_data in face_database.items():
            faces.append({
                'userId': user_id,
                'name': face_data['name'],
                'registeredAt': face_data['registered_at']
            })
        
        return jsonify({
            'success': True,
            'faces': faces,
            'count': len(faces)
        })
        
    except Exception as e:
        logger.error(f"Error in list_faces: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

@app.route('/delete-face/<user_id>', methods=['DELETE'])
def delete_face(user_id):
    """Delete a registered face"""
    try:
        if user_id in face_database:
            del face_database[user_id]
            save_face_database()
            return jsonify({
                'success': True,
                'message': 'Face deleted successfully'
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Face not found'
            }), 404
        
    except Exception as e:
        logger.error(f"Error in delete_face: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

if __name__ == '__main__':
    # Load existing face database
    load_face_database()
    
    # Create uploads directory if it doesn't exist
    os.makedirs('uploads', exist_ok=True)
    
    # Run the Flask app
    app.run(host='0.0.0.0', port=8000, debug=True)
