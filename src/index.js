const app = require('./app');
const config = require('./config/config');

const PORT = config.PORT;
const NODE_ENV = config.NODE_ENV;

const server = app.listen(PORT, () => {
  console.log(`
    ╔═══════════════════════════════════╗
    ║      ScanAR Backend Server        ║
    ╚═══════════════════════════════════╝

    Environment: ${NODE_ENV}
    Port: ${PORT}
    URL: http://localhost:${PORT}

    Endpoints:
    - POST   /api/auth/signup
    - POST   /api/auth/login
    - GET    /api/auth/profile
    - PUT    /api/auth/profile
    - POST   /api/sessions
    - GET    /api/sessions
    - POST   /api/sessions/:sessionId/start
    - POST   /api/sessions/:sessionId/end
    - POST   /api/attendance/mark
    - GET    /api/attendance/my-attendance
    - GET    /api/courses
    - POST   /api/courses

    Health: GET /health
  `);
});

// Handle uncaught exceptions
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

module.exports = server;
