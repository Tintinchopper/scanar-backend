const bcrypt = require('bcryptjs');
const { db, auth } = require('../config/firebase');
const { generateToken, generateRefreshToken } = require('../utils/jwt');

const authService = {
  async signup(email, password, firstName, lastName, role, department, studentId) {
    // Check if user already exists
    const existingUser = await db.collection('users').where('email', '==', email).get();
    if (!existingUser.empty) {
      throw new Error('User already exists');
    }

    // Create Firebase Auth user
    const firebaseUser = await auth.createUser({
      email,
      password,
      displayName: `${firstName} ${lastName}`,
    });

    // Hash password for additional security
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user document in Firestore
    await db.collection('users').doc(firebaseUser.uid).set({
      userId: firebaseUser.uid,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role,
      studentId: studentId || null,
      department,
      profilePicture: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const accessToken = generateToken(firebaseUser.uid, role);
    const refreshToken = generateRefreshToken(firebaseUser.uid, role);

    return {
      userId: firebaseUser.uid,
      email,
      firstName,
      lastName,
      role,
      accessToken,
      refreshToken,
    };
  },

  async login(email, password) {
    console.log('[authService.login] email:', email, 'password length:', password?.length);
    // Find user in Firestore
    const userSnapshot = await db.collection('users').where('email', '==', email).get();
    console.log('[authService.login] userSnapshot.empty:', userSnapshot.empty);
    if (userSnapshot.empty) {
      throw new Error('Invalid credentials');
    }

    const userDoc = userSnapshot.docs[0];
    const user = userDoc.data();
    console.log('[authService.login] found user email:', user.email);

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('[authService.login] isPasswordValid:', isPasswordValid);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const accessToken = generateToken(user.userId, user.role);
    const refreshToken = generateRefreshToken(user.userId, user.role);

    return {
      userId: user.userId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      accessToken,
      refreshToken,
    };
  },

  async getUserProfile(userId) {
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    const user = userDoc.data();
    delete user.password;
    return user;
  },

  async updateUserProfile(userId, updates) {
    const allowedUpdates = ['firstName', 'lastName', 'profilePicture', 'department'];
    const filteredUpdates = {};

    Object.keys(updates).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    filteredUpdates.updatedAt = new Date();

    await db.collection('users').doc(userId).update(filteredUpdates);
    return this.getUserProfile(userId);
  },
};

module.exports = authService;
