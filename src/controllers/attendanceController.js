const attendanceService = require('../services/attendanceService');

const attendanceController = {
  async markAttendance(req, res, next) {
    try {
      console.log('[attendanceController.markAttendance] req.user:', req.user);
      console.log('[attendanceController.markAttendance] req.body:', req.body);
      
      const { userId } = req.user;
      const { sessionId, scanMethod, location } = req.body;

      console.log('[attendanceController.markAttendance] Calling service with:', { sessionId, userId, scanMethod, location });

      const attendance = await attendanceService.markAttendance(
        sessionId,
        userId,
        scanMethod,
        location
      );

      console.log('[attendanceController.markAttendance] Success:', attendance);

      res.status(201).json({
        message: 'Attendance marked successfully',
        attendance,
      });
    } catch (error) {
      console.error('[attendanceController.markAttendance] Error:', error.message, error.stack);
      next(error);
    }
  },

  async getSessionAttendance(req, res, next) {
    try {
      const { sessionId } = req.params;

      const attendance = await attendanceService.getSessionAttendance(sessionId);

      res.status(200).json({
        sessionId,
        count: attendance.length,
        records: attendance,
      });
    } catch (error) {
      next(error);
    }
  },

  async getStudentAttendance(req, res, next) {
    try {
      const { userId } = req.user;

      const attendance = await attendanceService.getStudentAttendance(userId);

      res.status(200).json({
        studentId: userId,
        totalRecords: attendance.length,
        records: attendance,
      });
    } catch (error) {
      next(error);
    }
  },

  async getStudentCourseAttendance(req, res, next) {
    try {
      const { userId } = req.user;
      const { courseId } = req.params;

      const courseAttendance = await attendanceService.getStudentCourseAttendance(
        userId,
        courseId
      );

      res.status(200).json(courseAttendance);
    } catch (error) {
      next(error);
    }
  },

  async getRecentAttendance(req, res, next) {
    try {
      const { userId } = req.user;
      const { limit = 10 } = req.query;

      const attendance = await attendanceService.getRecentAttendance(userId, parseInt(limit, 10));

      res.status(200).json({
        studentId: userId,
        limit: parseInt(limit, 10),
        records: attendance,
      });
    } catch (error) {
      next(error);
    }
  },

  async manuallyMarkAttendance(req, res, next) {
    try {
      const { sessionId, studentId } = req.body;

      const attendance = await attendanceService.manuallyMarkAttendance(sessionId, studentId);

      res.status(201).json({
        message: 'Attendance marked manually',
        attendance,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = attendanceController;
