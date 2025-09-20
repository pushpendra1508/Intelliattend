const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Session = require('../models/Session');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/sessions
// @desc    Get all sessions for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, course } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    
    if (req.user.role === 'student') {
      query.enrolledStudents = req.user._id;
    } else if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    if (course) {
      query.course = new RegExp(course, 'i');
    }

    const sessions = await Session.find(query)
      .populate('teacher', 'name email')
      .populate('enrolledStudents', 'name email studentId')
      .sort({ scheduledDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Session.countDocuments(query);

    res.json({
      success: true,
      data: {
        sessions,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching sessions'
    });
  }
});

// @route   GET /api/sessions/:id
// @desc    Get session by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('enrolledStudents', 'name email studentId');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user has access to this session
    const hasAccess = req.user.role === 'admin' || 
                     session.teacher._id.toString() === req.user._id.toString() ||
                     session.enrolledStudents.some(student => 
                       student._id.toString() === req.user._id.toString()
                     );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this session'
      });
    }

    res.json({
      success: true,
      data: { session }
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching session'
    });
  }
});

// @route   POST /api/sessions
// @desc    Create a new session
// @access  Private (Teacher/Admin only)
router.post('/', auth, authorize('teacher', 'admin'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('course').trim().notEmpty().withMessage('Course is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('scheduledDate').isISO8601().withMessage('Valid scheduled date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
  body('duration').isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
  body('location.type').isIn(['physical', 'online', 'hybrid']).withMessage('Invalid location type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const sessionData = {
      ...req.body,
      teacher: req.user._id
    };

    const session = new Session(sessionData);
    await session.save();

    await session.populate('teacher', 'name email');

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: { session }
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating session'
    });
  }
});

// @route   PUT /api/sessions/:id
// @desc    Update session
// @access  Private (Teacher/Admin only)
router.put('/:id', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is the teacher or admin
    if (req.user.role !== 'admin' && session.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to update this session'
      });
    }

    const updatedSession = await Session.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('teacher', 'name email')
     .populate('enrolledStudents', 'name email studentId');

    res.json({
      success: true,
      message: 'Session updated successfully',
      data: { session: updatedSession }
    });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating session'
    });
  }
});

// @route   DELETE /api/sessions/:id
// @desc    Delete session
// @access  Private (Teacher/Admin only)
router.delete('/:id', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is the teacher or admin
    if (req.user.role !== 'admin' && session.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to delete this session'
      });
    }

    await Session.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting session'
    });
  }
});

// @route   POST /api/sessions/:id/enroll
// @desc    Enroll student in session
// @access  Private
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is already enrolled
    if (session.enrolledStudents.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this session'
      });
    }

    session.enrolledStudents.push(req.user._id);
    await session.save();

    res.json({
      success: true,
      message: 'Successfully enrolled in session'
    });
  } catch (error) {
    console.error('Enroll session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while enrolling in session'
    });
  }
});

// @route   POST /api/sessions/:id/unenroll
// @desc    Unenroll student from session
// @access  Private
router.post('/:id/unenroll', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    session.enrolledStudents = session.enrolledStudents.filter(
      studentId => studentId.toString() !== req.user._id.toString()
    );
    await session.save();

    res.json({
      success: true,
      message: 'Successfully unenrolled from session'
    });
  } catch (error) {
    console.error('Unenroll session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while unenrolling from session'
    });
  }
});

// @route   POST /api/sessions/:id/start
// @desc    Start session
// @access  Private (Teacher/Admin only)
router.post('/:id/start', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (session.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied to start this session'
      });
    }

    session.status = 'active';
    await session.save();

    res.json({
      success: true,
      message: 'Session started successfully',
      data: { session }
    });
  } catch (error) {
    console.error('Start session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while starting session'
    });
  }
});

// @route   POST /api/sessions/:id/end
// @desc    End session
// @access  Private (Teacher/Admin only)
router.post('/:id/end', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (session.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied to end this session'
      });
    }

    session.status = 'completed';
    await session.save();

    res.json({
      success: true,
      message: 'Session ended successfully',
      data: { session }
    });
  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while ending session'
    });
  }
});

module.exports = router;
