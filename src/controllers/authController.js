const authService = require('../services/authService');

const authController = {
  async signup(req, res, next) {
    try {
      const { email, password, firstName, lastName, role, department, studentId } = req.validatedData;

      const user = await authService.signup(
        email,
        password,
        firstName,
        lastName,
        role,
        department,
        studentId
      );

      res.status(201).json({
        message: 'User created successfully',
        user,
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.validatedData;

      const user = await authService.login(email, password);

      res.status(200).json({
        message: 'Login successful',
        user,
      });
    } catch (error) {
      next(error);
    }
  },

  async getProfile(req, res, next) {
    try {
      const { userId } = req.user;

      const user = await authService.getUserProfile(userId);

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const { userId } = req.user;
      const updates = req.body;

      const user = await authService.updateUserProfile(userId, updates);

      res.status(200).json({
        message: 'Profile updated successfully',
        user,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
