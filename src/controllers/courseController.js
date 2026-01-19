const courseService = require('../services/courseService');

const courseController = {
  async createCourse(req, res, next) {
    try {
      const { userId } = req.user;
      const { courseName, courseCode, department, semester, requiredAttendance } = req.validatedData;

      const course = await courseService.createCourse(
        courseName,
        courseCode,
        department,
        userId,
        semester,
        requiredAttendance
      );

      res.status(201).json({
        message: 'Course created successfully',
        course,
      });
    } catch (error) {
      next(error);
    }
  },

  async getCourse(req, res, next) {
    try {
      const { courseId } = req.params;

      const course = await courseService.getCourseById(courseId);

      res.status(200).json(course);
    } catch (error) {
      next(error);
    }
  },

  async getTeacherCourses(req, res, next) {
    try {
      const { userId } = req.user;

      const courses = await courseService.getTeacherCourses(userId);

      res.status(200).json({ courses });
    } catch (error) {
      next(error);
    }
  },

  async getStudentCourses(req, res, next) {
    try {
      const { userId } = req.user;

      const courses = await courseService.getStudentCourses(userId);

      res.status(200).json(courses);
    } catch (error) {
      next(error);
    }
  },

  async enrollStudent(req, res, next) {
    try {
      const { courseId } = req.params;
      const { studentId } = req.body;

      const course = await courseService.enrollStudent(courseId, studentId);

      res.status(200).json({
        message: 'Student enrolled successfully',
        course,
      });
    } catch (error) {
      next(error);
    }
  },

  async removeStudent(req, res, next) {
    try {
      const { courseId, studentId } = req.params;

      const course = await courseService.removeStudent(courseId, studentId);

      res.status(200).json({
        message: 'Student removed successfully',
        course,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateCourse(req, res, next) {
    try {
      const { courseId } = req.params;
      const updates = req.body;

      const course = await courseService.updateCourse(courseId, updates);

      res.status(200).json({
        message: 'Course updated successfully',
        course,
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteCourse(req, res, next) {
    try {
      const { courseId } = req.params;

      await courseService.deleteCourse(courseId);

      res.status(200).json({
        message: 'Course deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = courseController;
