const admin = require('firebase-admin');
const config = require('./config');

const serviceAccount = {
  type: 'service_account',
  project_id: config.FIREBASE_PROJECT_ID,
  private_key: config.FIREBASE_PRIVATE_KEY,
  client_email: config.FIREBASE_CLIENT_EMAIL,
};

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: config.FIREBASE_DATABASE_URL,
});

module.exports = {
  db: admin.firestore(),
  auth: admin.auth(),
  storage: admin.storage(),
};
