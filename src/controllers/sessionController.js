const sessionService = require('../services/sessionService');
const courseService = require('../services/courseService');

const sessionController = {
  async createSession(req, res, next) {
    try {
      const { userId } = req.user;
      const { courseId, startTime, endTime, location } = req.validatedData;

      const session = await sessionService.createSession(
        courseId,
        userId,
        startTime,
        endTime,
        location
      );

      // Increment course session count
      await courseService.incrementTotalSessions(courseId);

      res.status(201).json({
        message: 'Session created successfully',
        session,
      });
    } catch (error) {
      next(error);
    }
  },

  async getSession(req, res, next) {
    try {
      const { sessionId } = req.params;

      const session = await sessionService.getSessionById(sessionId);

      res.status(200).json(session);
    } catch (error) {
      next(error);
    }
  },

  async getTeacherSessions(req, res, next) {
    try {
      const { userId } = req.user;

      const sessions = await sessionService.getTeacherSessions(userId);

      res.status(200).json(sessions);
    } catch (error) {
      next(error);
    }
  },

  async getCourseSessions(req, res, next) {
    try {
      const { courseId } = req.params;

      const sessions = await sessionService.getCourseSessions(courseId);

      res.status(200).json(sessions);
    } catch (error) {
      next(error);
    }
  },

  async startSession(req, res, next) {
    try {
      const { sessionId } = req.params;

      const session = await sessionService.startSession(sessionId);

      res.status(200).json({
        message: 'Session started',
        session,
      });
    } catch (error) {
      next(error);
    }
  },

  async endSession(req, res, next) {
    try {
      const { sessionId } = req.params;

      const session = await sessionService.endSession(sessionId);

      res.status(200).json({
        message: 'Session ended',
        session,
      });
    } catch (error) {
      next(error);
    }
  },

  async rotateQRCode(req, res, next) {
    try {
      const { sessionId } = req.params;

      const session = await sessionService.rotateQRCode(sessionId);

      res.status(200).json({
        message: 'QR code rotated',
        session,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = sessionController;
