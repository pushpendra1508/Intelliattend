const express = require('express');
const multer = require('multer');
const axios = require('axios');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   POST /api/face-recognition/register-face
// @desc    Register user's face for recognition
// @access  Private
router.post('/register-face', auth, upload.single('faceImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Convert image to base64
    const imageBase64 = req.file.buffer.toString('base64');
    
    // Call face recognition API
    const faceRecognitionResponse = await axios.post(
      `${process.env.FACE_RECOGNITION_API_URL}/register-face`,
      {
        userId: req.user._id.toString(),
        image: imageBase64,
        name: req.user.name
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    if (faceRecognitionResponse.data.success) {
      // Update user with face encoding
      await User.findByIdAndUpdate(req.user._id, {
        faceEncoding: faceRecognitionResponse.data.faceEncoding,
        profileImage: imageBase64
      });

      res.json({
        success: true,
        message: 'Face registered successfully',
        data: {
          faceId: faceRecognitionResponse.data.faceId,
          confidence: faceRecognitionResponse.data.confidence
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: faceRecognitionResponse.data.message || 'Face registration failed'
      });
    }
  } catch (error) {
    console.error('Face registration error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'Face recognition service is unavailable'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during face registration'
    });
  }
});

// @route   POST /api/face-recognition/recognize
// @desc    Recognize face from image
// @access  Private
router.post('/recognize', auth, upload.single('faceImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const imageBase64 = req.file.buffer.toString('base64');
    
    // Call face recognition API
    const recognitionResponse = await axios.post(
      `${process.env.FACE_RECOGNITION_API_URL}/recognize`,
      {
        image: imageBase64,
        sessionId: req.body.sessionId
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    if (recognitionResponse.data.success) {
      res.json({
        success: true,
        message: 'Face recognized successfully',
        data: {
          userId: recognitionResponse.data.userId,
          name: recognitionResponse.data.name,
          confidence: recognitionResponse.data.confidence,
          faceImage: recognitionResponse.data.faceImage
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: recognitionResponse.data.message || 'Face recognition failed'
      });
    }
  } catch (error) {
    console.error('Face recognition error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'Face recognition service is unavailable'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during face recognition'
    });
  }
});

// @route   POST /api/face-recognition/verify-attendance
// @desc    Verify attendance using face recognition
// @access  Private
router.post('/verify-attendance', auth, upload.single('faceImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const { sessionId, location } = req.body;
    const imageBase64 = req.file.buffer.toString('base64');
    
    // Call face recognition API for verification
    const verificationResponse = await axios.post(
      `${process.env.FACE_RECOGNITION_API_URL}/verify-attendance`,
      {
        image: imageBase64,
        sessionId,
        userId: req.user._id.toString(),
        location: location ? JSON.parse(location) : null
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    if (verificationResponse.data.success) {
      res.json({
        success: true,
        message: 'Attendance verified successfully',
        data: {
          verified: true,
          confidence: verificationResponse.data.confidence,
          faceImage: verificationResponse.data.faceImage,
          location: verificationResponse.data.location
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: verificationResponse.data.message || 'Attendance verification failed',
        data: {
          verified: false,
          confidence: verificationResponse.data.confidence || 0
        }
      });
    }
  } catch (error) {
    console.error('Attendance verification error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'Face recognition service is unavailable'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during attendance verification'
    });
  }
});

// @route   GET /api/face-recognition/status
// @desc    Check face recognition service status
// @access  Private
router.get('/status', auth, async (req, res) => {
  try {
    const statusResponse = await axios.get(
      `${process.env.FACE_RECOGNITION_API_URL}/status`,
      { timeout: 5000 }
    );

    res.json({
      success: true,
      data: {
        status: 'online',
        version: statusResponse.data.version || 'unknown',
        uptime: statusResponse.data.uptime || 0
      }
    });
  } catch (error) {
    console.error('Face recognition status check error:', error);
    
    res.json({
      success: false,
      data: {
        status: 'offline',
        message: 'Face recognition service is unavailable'
      }
    });
  }
});

module.exports = router;
