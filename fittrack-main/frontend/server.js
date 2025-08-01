// =========================================================================
//  FITTRACK BACKEND SERVER
// =========================================================================

// Import necessary modules
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables from .env file

// Import route files
const authRoutes = require('./routes/auth');
const apiProxyRoutes = require('./routes/api-proxy');

// Initialize the Express app
const app = express();
const PORT = 5001;

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('ERROR: MONGO_URI environment variable is not defined. Exiting.');
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// JWT Secret: It's critical to set a secure, random key here.
const JWT_SECRET = process.env.JWT_SECRET;

// Check if JWT_SECRET is set
if (!JWT_SECRET || JWT_SECRET === '') {
  console.error('ERROR: JWT_SECRET must be defined. Exiting.');
  process.exit(1);
}

// Use middleware
app.use(cors()); // Enable CORS for all routes
app.use(bodyParser.json()); // Parse incoming JSON requests

// =========================================================================
//  MOUNT API ROUTES
// =========================================================================

// Pass the JWT_SECRET to the auth routes file
app.use('/api/auth', authRoutes(JWT_SECRET)); 
// The api proxy routes don't need the secret, so we can mount them directly
app.use('/api', apiProxyRoutes); 

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
