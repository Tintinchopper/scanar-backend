const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const { roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Student routes
router.post(
  '/mark',
  (req, res, next) => roleMiddleware(['student'])(req, res, next),
  attendanceController.markAttendance
);

router.get(
  '/my-attendance',
  (req, res, next) => roleMiddleware(['student'])(req, res, next),
  attendanceController.getStudentAttendance
);

router.get(
  '/my-attendance/:courseId',
  (req, res, next) => roleMiddleware(['student'])(req, res, next),
  attendanceController.getStudentCourseAttendance
);

router.get(
  '/my-recent',
  (req, res, next) => roleMiddleware(['student'])(req, res, next),
  attendanceController.getRecentAttendance
);

// Teacher/Admin routes
router.get(
  '/session/:sessionId',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  attendanceController.getSessionAttendance
);

router.post(
  '/manual',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  attendanceController.manuallyMarkAttendance
);

module.exports = router;
