const Joi = require('joi');

const schemas = {
  // Auth schemas
  signup: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/).required(),
    firstName: Joi.string().min(2).required(),
    lastName: Joi.string().min(2).required(),
    role: Joi.string().valid('student', 'teacher', 'admin').required(),
    studentId: Joi.string().allow(null).optional().when('role', {
      is: 'student',
      then: Joi.string().required(),
      otherwise: Joi.string().allow(null).optional(),
    }),
    department: Joi.string().required(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  // Session schemas
  createSession: Joi.object({
    courseId: Joi.string().required(),
    startTime: Joi.date().required(),
    endTime: Joi.date().min(Joi.ref('startTime')).required(),
    location: Joi.string().required(),
  }),

  // Course schemas
  createCourse: Joi.object({
    courseName: Joi.string().min(3).required(),
    courseCode: Joi.string().required(),
    department: Joi.string().required(),
    semester: Joi.string().required(),
    requiredAttendance: Joi.number().min(0).max(100).required(),
  }),

  // Attendance schemas
  markAttendance: Joi.object({
    sessionId: Joi.string().required(),
    studentId: Joi.string().required(),
    scanMethod: Joi.string().valid('qr', 'manual').required(),
  }),
};

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map((d) => ({
          field: d.path.join('.'),
          message: d.message,
        })),
      });
    }
    req.validatedData = value;
    next();
  };
};

module.exports = {
  schemas,
  validate,
};
