const { db } = require('../config/firebase');

const courseService = {
  async createCourse(courseName, courseCode, department, teacherId, semester, requiredAttendance) {
    const courseId = db.collection('courses').doc().id;

    const courseData = {
      courseId,
      courseName,
      courseCode,
      department,
      teacherId,
      semester,
      totalSessions: 0,
      requiredAttendance,
      enrolledStudents: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection('courses').doc(courseId).set(courseData);
    return courseData;
  },

  async getCourseById(courseId) {
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      throw new Error('Course not found');
    }
    return courseDoc.data();
  },

  async getTeacherCourses(teacherId) {
    const coursesSnapshot = await db
      .collection('courses')
      .where('teacherId', '==', teacherId)
      .get();

    return coursesSnapshot.docs.map((doc) => doc.data());
  },

  async getStudentCourses(studentId) {
    const coursesSnapshot = await db
      .collection('courses')
      .where('enrolledStudents', 'array-contains', studentId)
      .get();

    return coursesSnapshot.docs.map((doc) => doc.data());
  },

  async enrollStudent(courseId, studentId) {
    const course = await this.getCourseById(courseId);

    if (course.enrolledStudents.includes(studentId)) {
      throw new Error('Student is already enrolled in this course');
    }

    await db.collection('courses').doc(courseId).update({
      enrolledStudents: [...course.enrolledStudents, studentId],
      updatedAt: new Date(),
    });

    return this.getCourseById(courseId);
  },

  async removeStudent(courseId, studentId) {
    const course = await this.getCourseById(courseId);

    if (!course.enrolledStudents.includes(studentId)) {
      throw new Error('Student is not enrolled in this course');
    }

    await db.collection('courses').doc(courseId).update({
      enrolledStudents: course.enrolledStudents.filter((id) => id !== studentId),
      updatedAt: new Date(),
    });

    return this.getCourseById(courseId);
  },

  async updateCourse(courseId, updates) {
    const allowedUpdates = ['courseName', 'courseCode', 'department', 'requiredAttendance'];
    const filteredUpdates = {};

    Object.keys(updates).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    filteredUpdates.updatedAt = new Date();

    await db.collection('courses').doc(courseId).update(filteredUpdates);
    return this.getCourseById(courseId);
  },

  async incrementTotalSessions(courseId) {
    const course = await this.getCourseById(courseId);
    await db.collection('courses').doc(courseId).update({
      totalSessions: course.totalSessions + 1,
      updatedAt: new Date(),
    });
  },

  async deleteCourse(courseId) {
    // Delete the course (sessions will remain but can be cleaned up separately)
    await db.collection('courses').doc(courseId).delete();
    
    // Note: Associated sessions are not automatically deleted
    // They can be cleaned up separately if needed
  },
};

module.exports = courseService;
