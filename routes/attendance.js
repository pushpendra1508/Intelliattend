const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Attendance = require('../models/Attendance');
const Session = require('../models/Session');
const User = require('../models/User');

const router = express.Router();

// @route   POST /api/attendance/mark
// @desc    Mark attendance for a session
// @access  Private
router.post('/mark', auth, [
  body('sessionId').isMongoId().withMessage('Valid session ID is required'),
  body('location.latitude').isFloat().withMessage('Valid latitude is required'),
  body('location.longitude').isFloat().withMessage('Valid longitude is required'),
  body('faceRecognitionData.confidence').optional().isFloat({ min: 0, max: 1 }),
  body('faceRecognitionData.faceImage').optional().isString()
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

    const { sessionId, location, faceRecognitionData, notes } = req.body;

    // Check if session exists and is active
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (session.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Session is not active'
      });
    }

    // Check if user is enrolled in the session
    const isEnrolled = session.enrolledStudents.some(
      studentId => studentId.toString() === req.user._id.toString()
    );

    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this session'
      });
    }

    // Check if attendance is already marked
    const existingAttendance = await Attendance.findOne({
      student: req.user._id,
      session: sessionId
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message: 'Attendance already marked for this session'
      });
    }

    // Determine attendance status based on time
    const now = new Date();
    const sessionStartTime = new Date(`${session.scheduledDate.toDateString()} ${session.startTime}`);
    const lateThreshold = new Date(sessionStartTime.getTime() + (session.settings?.lateThreshold || 15) * 60000);
    
    let status = 'present';
    if (now > lateThreshold) {
      status = 'late';
    }

    // Create attendance record
    const attendance = new Attendance({
      student: req.user._id,
      session: sessionId,
      location,
      faceRecognitionData: faceRecognitionData || {},
      status,
      notes,
      markedBy: req.user._id,
      isOnline: session.location.type === 'online' || session.location.type === 'hybrid'
    });

    await attendance.save();

    // Update session attendance stats
    await updateSessionAttendanceStats(sessionId);

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking attendance'
    });
  }
});

// @route   GET /api/attendance/session/:sessionId
// @desc    Get attendance for a specific session
// @access  Private
router.get('/session/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    // Check if user has access to this session
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    const hasAccess = req.user.role === 'admin' || 
                     session.teacher.toString() === req.user._id.toString() ||
                     session.enrolledStudents.some(studentId => 
                       studentId.toString() === req.user._id.toString()
                     );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this session attendance'
      });
    }

    const attendance = await Attendance.find({ session: sessionId })
      .populate('student', 'name email studentId')
      .populate('markedBy', 'name email')
      .sort({ markedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments({ session: sessionId });

    res.json({
      success: true,
      data: {
        attendance,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get session attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance'
    });
  }
});

// @route   GET /api/attendance/student/:studentId
// @desc    Get attendance for a specific student
// @access  Private
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 20, course, status } = req.query;
    const skip = (page - 1) * limit;

    // Check if user has access to this student's attendance
    if (req.user.role !== 'admin' && 
        req.user.role !== 'teacher' && 
        studentId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this student attendance'
      });
    }

    let query = { student: studentId };
    
    if (status) {
      query.status = status;
    }

    const attendance = await Attendance.find(query)
      .populate('session', 'title course subject scheduledDate startTime endTime')
      .populate('markedBy', 'name email')
      .sort({ markedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Filter by course if specified
    let filteredAttendance = attendance;
    if (course) {
      filteredAttendance = attendance.filter(record => 
        record.session.course.toLowerCase().includes(course.toLowerCase())
      );
    }

    const total = await Attendance.countDocuments(query);

    res.json({
      success: true,
      data: {
        attendance: filteredAttendance,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student attendance'
    });
  }
});

// @route   GET /api/attendance/my-attendance
// @desc    Get current user's attendance
// @access  Private
router.get('/my-attendance', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, course, status, startDate, endDate } = req.query;
    const skip = (page - 1) * limit;

    let query = { student: req.user._id };
    
    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.markedAt = {};
      if (startDate) query.markedAt.$gte = new Date(startDate);
      if (endDate) query.markedAt.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(query)
      .populate('session', 'title course subject scheduledDate startTime endTime')
      .sort({ markedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Filter by course if specified
    let filteredAttendance = attendance;
    if (course) {
      filteredAttendance = attendance.filter(record => 
        record.session.course.toLowerCase().includes(course.toLowerCase())
      );
    }

    const total = await Attendance.countDocuments(query);

    // Calculate attendance statistics
    const stats = await calculateAttendanceStats(req.user._id);

    res.json({
      success: true,
      data: {
        attendance: filteredAttendance,
        stats,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance'
    });
  }
});

// @route   PUT /api/attendance/:id
// @desc    Update attendance record
// @access  Private (Teacher/Admin only)
router.put('/:id', auth, authorize('teacher', 'admin'), [
  body('status').optional().isIn(['present', 'late', 'absent', 'excused']),
  body('notes').optional().isString().isLength({ max: 500 })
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

    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    const updatedAttendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('student', 'name email studentId')
     .populate('session', 'title course subject');

    // Update session attendance stats
    await updateSessionAttendanceStats(attendance.session);

    res.json({
      success: true,
      message: 'Attendance updated successfully',
      data: { attendance: updatedAttendance }
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating attendance'
    });
  }
});

// @route   DELETE /api/attendance/:id
// @desc    Delete attendance record
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    await Attendance.findByIdAndDelete(req.params.id);

    // Update session attendance stats
    await updateSessionAttendanceStats(attendance.session);

    res.json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting attendance'
    });
  }
});

// Helper function to update session attendance stats
async function updateSessionAttendanceStats(sessionId) {
  try {
    const stats = await Attendance.aggregate([
      { $match: { session: sessionId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const attendanceStats = {
      present: 0,
      late: 0,
      absent: 0,
      excused: 0
    };

    stats.forEach(stat => {
      attendanceStats[stat._id] = stat.count;
    });

    await Session.findByIdAndUpdate(sessionId, {
      attendanceStats
    });
  } catch (error) {
    console.error('Update attendance stats error:', error);
  }
}

// Helper function to calculate attendance statistics
async function calculateAttendanceStats(studentId) {
  try {
    const stats = await Attendance.aggregate([
      { $match: { student: studentId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = stats.reduce((sum, stat) => sum + stat.count, 0);
    const present = stats.find(stat => stat._id === 'present')?.count || 0;
    const late = stats.find(stat => stat._id === 'late')?.count || 0;
    const absent = stats.find(stat => stat._id === 'absent')?.count || 0;
    const excused = stats.find(stat => stat._id === 'excused')?.count || 0;

    return {
      total,
      present,
      late,
      absent,
      excused,
      attendanceRate: total > 0 ? Math.round(((present + late) / total) * 100) : 0
    };
  } catch (error) {
    console.error('Calculate attendance stats error:', error);
    return {
      total: 0,
      present: 0,
      late: 0,
      absent: 0,
      excused: 0,
      attendanceRate: 0
    };
  }
}

// @route   GET /api/attendance/stats
// @desc    Get attendance statistics for current user
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await calculateAttendanceStats(req.user._id);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching attendance statistics'
    });
  }
});

module.exports = router;
