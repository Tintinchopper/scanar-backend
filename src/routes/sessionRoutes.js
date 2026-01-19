const express = require('express');
const sessionController = require('../controllers/sessionController');
const { validate, schemas } = require('../utils/validation');
const { roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and teacher/admin role
router.use((req, res, next) => {
  roleMiddleware(['teacher', 'admin'])(req, res, next);
});

// Session management
router.post('/', validate(schemas.createSession), sessionController.createSession);
router.get('/', sessionController.getTeacherSessions);
router.get('/:sessionId', sessionController.getSession);
router.post('/:sessionId/start', sessionController.startSession);
router.post('/:sessionId/end', sessionController.endSession);
router.post('/:sessionId/rotate-qr', sessionController.rotateQRCode);

// Course sessions
router.get('/course/:courseId', sessionController.getCourseSessions);

module.exports = router;
