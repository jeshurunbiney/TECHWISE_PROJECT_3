// server/index.js

// 1. Load environment variables
import dotenv from 'dotenv';
dotenv.config();

// 2. Import libraries
import express from 'express';
import cors from 'cors';

// 3. Connect to MongoDB
import connectDB from './config/db.js';
await connectDB();

// 4.Import your route modules (you’ll create these soon)
import authRoutes from './routes/auth.js';
import dataRoutes from './routes/data.js';

// 5. Initialize Express
const app = express();

// 6. Middleware
app.use(cors());            // allow requests from your React app
app.use(express.json());    // parse JSON bodies

// 7. Mount routes
app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);

// 8. Start the server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
