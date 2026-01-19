const { db } = require('../config/firebase');
const config = require('../config/config');

const sessionService = {
  async createSession(courseId, teacherId, startTime, endTime, location) {
    const sessionId = db.collection('sessions').doc().id;
    const now = new Date();

    // Fetch course details to include in session
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      throw new Error('Course not found');
    }
    const course = courseDoc.data();

    // Generate initial QR code data (will be encrypted in actual implementation)
    const qrData = {
      sessionId,
      timestamp: now.getTime(),
      courseId,
    };

    const sessionData = {
      sessionId,
      courseId,
      courseName: course.courseName,
      courseCode: course.courseCode,
      teacherId,
      sessionDate: new Date(startTime),
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      location,
      qrCode: JSON.stringify(qrData),
      isActive: false,
      attendanceCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection('sessions').doc(sessionId).set(sessionData);
    return sessionData;
  },

  async getSessionById(sessionId) {
    const sessionDoc = await db.collection('sessions').doc(sessionId).get();
    if (!sessionDoc.exists) {
      throw new Error('Session not found');
    }
    return sessionDoc.data();
  },

  async getTeacherSessions(teacherId) {
    const sessionsSnapshot = await db
      .collection('sessions')
      .where('teacherId', '==', teacherId)
      .orderBy('startTime', 'desc')
      .get();

    return sessionsSnapshot.docs.map((doc) => doc.data());
  },

  async getCourseSessions(courseId) {
    const sessionsSnapshot = await db
      .collection('sessions')
      .where('courseId', '==', courseId)
      .orderBy('startTime', 'desc')
      .get();

    return sessionsSnapshot.docs.map((doc) => doc.data());
  },

  async startSession(sessionId) {
    const session = await this.getSessionById(sessionId);
    const now = new Date();

    if (now < session.startTime) {
      throw new Error('Session start time has not been reached');
    }

    await db.collection('sessions').doc(sessionId).update({
      isActive: true,
      updatedAt: now,
    });

    return this.getSessionById(sessionId);
  },

  async endSession(sessionId) {
    const session = await this.getSessionById(sessionId);
    const now = new Date();

    if (!session.isActive) {
      throw new Error('Session is not active');
    }

    if (now < session.endTime) {
      console.warn('Session end time has not been reached, but ending anyway');
    }

    await db.collection('sessions').doc(sessionId).update({
      isActive: false,
      updatedAt: now,
    });

    return this.getSessionById(sessionId);
  },

  async updateAttendanceCount(sessionId, count) {
    await db.collection('sessions').doc(sessionId).update({
      attendanceCount: count,
      updatedAt: new Date(),
    });
  },

  async rotateQRCode(sessionId) {
    const session = await this.getSessionById(sessionId);
    const now = new Date();

    const qrData = {
      sessionId,
      timestamp: now.getTime(),
      courseId: session.courseId,
      rotation: (parseInt(JSON.parse(session.qrCode).rotation || 0, 10) + 1),
    };

    await db.collection('sessions').doc(sessionId).update({
      qrCode: JSON.stringify(qrData),
      updatedAt: now,
    });

    return this.getSessionById(sessionId);
  },
};

module.exports = sessionService;
