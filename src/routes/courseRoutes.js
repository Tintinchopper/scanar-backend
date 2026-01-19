const express = require('express');
const courseController = require('../controllers/courseController');
const { validate, schemas } = require('../utils/validation');
const { roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public route - list student courses
router.get(
  '/my-courses',
  (req, res, next) => roleMiddleware(['student'])(req, res, next),
  courseController.getStudentCourses
);

// Teacher routes - create course
router.post(
  '/',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  validate(schemas.createCourse),
  courseController.createCourse
);

// Teacher routes - get own courses
router.get(
  '/teacher',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  courseController.getTeacherCourses
);

// Get course details
router.get('/:courseId', courseController.getCourse);

// Admin/Teacher routes - manage courses
router.put(
  '/:courseId',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  courseController.updateCourse
);

router.delete(
  '/:courseId',
  (req, res, next) => roleMiddleware(['teacher', 'admin'])(req, res, next),
  courseController.deleteCourse
);

// Admin/Teacher routes - manage enrollments
router.post(
  '/:courseId/enroll',
  (req, res, next) => roleMiddleware(['admin'])(req, res, next),
  courseController.enrollStudent
);

router.delete(
  '/:courseId/students/:studentId',
  (req, res, next) => roleMiddleware(['admin'])(req, res, next),
  courseController.removeStudent
);

module.exports = router;
