const express = require('express');
const authController = require('../controllers/authController');
const { validate, schemas } = require('../utils/validation');

const router = express.Router();

// Public routes
router.post('/signup', validate(schemas.signup), authController.signup);
router.post('/login', validate(schemas.login), authController.login);

// Protected routes (require authentication)
router.get('/profile', (req, res, next) => {
  // Middleware will be applied at app level
  authController.getProfile(req, res, next);
});

router.put('/profile', (req, res, next) => {
  // Middleware will be applied at app level
  authController.updateProfile(req, res, next);
});

module.exports = router;
