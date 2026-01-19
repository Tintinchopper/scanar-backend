const { db } = require('../config/firebase');

const attendanceService = {
  async markAttendance(sessionId, studentId, scanMethod, location = null) {
    console.log('[attendanceService.markAttendance] sessionId:', sessionId, 'studentId:', studentId, 'scanMethod:', scanMethod);
    
    // Verify session exists and is active
    const sessionDoc = await db.collection('sessions').doc(sessionId).get();
    console.log('[attendanceService.markAttendance] sessionDoc.exists:', sessionDoc.exists);
    
    if (!sessionDoc.exists) {
      throw new Error('Session not found');
    }

    const session = sessionDoc.data();
    console.log('[attendanceService.markAttendance] session:', JSON.stringify(session, null, 2));
    
    const now = new Date();

    // Check if session is active
    if (!session.isActive) {
      throw new Error('Session is not active');
    }

    // Note: We don't check if session has ended to allow teachers flexibility
    // Teachers can manually end sessions when they want to stop accepting attendance

    // Check for duplicate attendance
    const existingAttendance = await db
      .collection('attendance')
      .where('sessionId', '==', sessionId)
      .where('studentId', '==', studentId)
      .get();

    if (!existingAttendance.empty) {
      throw new Error('Student has already marked attendance for this session');
    }

    // Get student info
    const studentDoc = await db.collection('users').doc(studentId).get();
    if (!studentDoc.exists) {
      throw new Error('Student not found');
    }

    const student = studentDoc.data();

    // Create attendance record
    const attendanceId = db.collection('attendance').doc().id;
    const attendanceData = {
      attendanceId,
      sessionId,
      studentId,
      studentName: `${student.firstName} ${student.lastName}`,
      courseName: session.courseName,
      timestamp: now,
      location,
      scanMethod,
    };

    await db.collection('attendance').doc(attendanceId).set(attendanceData);

    // Update session attendance count
    const currentCount = session.attendanceCount || 0;
    await db.collection('sessions').doc(sessionId).update({
      attendanceCount: currentCount + 1,
      updatedAt: now,
    });

    return attendanceData;
  },

  async getSessionAttendance(sessionId) {
    const attendanceSnapshot = await db
      .collection('attendance')
      .where('sessionId', '==', sessionId)
      .get();

    return attendanceSnapshot.docs.map((doc) => doc.data());
  },

  async getStudentAttendance(studentId) {
    const attendanceSnapshot = await db
      .collection('attendance')
      .where('studentId', '==', studentId)
      .orderBy('timestamp', 'desc')
      .get();

    return attendanceSnapshot.docs.map((doc) => doc.data());
  },

  async getStudentCourseAttendance(studentId, courseId) {
    const sessionsSnapshot = await db
      .collection('sessions')
      .where('courseId', '==', courseId)
      .get();

    const sessionIds = sessionsSnapshot.docs.map((doc) => doc.data().sessionId);

    const attendanceSnapshot = await db
      .collection('attendance')
      .where('studentId', '==', studentId)
      .get();

    const attendance = attendanceSnapshot.docs
      .map((doc) => doc.data())
      .filter((att) => sessionIds.includes(att.sessionId));

    return {
      totalSessions: sessionIds.length,
      attendedSessions: attendance.length,
      attendancePercentage: ((attendance.length / sessionIds.length) * 100).toFixed(2),
      records: attendance,
    };
  },

  async getRecentAttendance(studentId, limit = 10) {
    const attendanceSnapshot = await db
      .collection('attendance')
      .where('studentId', '==', studentId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    return attendanceSnapshot.docs.map((doc) => doc.data());
  },

  async manuallyMarkAttendance(sessionId, studentId) {
    return this.markAttendance(sessionId, studentId, 'manual');
  },
};

module.exports = attendanceService;
