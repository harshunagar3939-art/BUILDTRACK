require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const Project = require('./models/Project');
const AppData = require('./models/AppData');

const app = express();

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || '';

const ALLOWED_KEYS = [
  'projects',
  'floors',
  'measurements',
  'materials',
  'quotations',
  'expenses',
  'payments',
  'progress',
  'settings'
];

// Middlewares
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// MongoDB connection
let connectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!MONGO_URI) {
    throw new Error('MONGO_URI is missing');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGO_URI);
  }

  try {
    await connectionPromise;
    console.log('MongoDB connected successfully');
  } catch (error) {
    connectionPromise = null;
    throw error;
  }
}

// Check database connection
function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// Connect MongoDB before every request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);

    res.status(500).json({
      message: 'MongoDB connection failed'
    });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({
    app: 'BUILDTRACK API',
    status: 'running',
    database: isDbConnected()
      ? 'connected'
      : 'not connected'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: isDbConnected()
      ? 'connected'
      : 'not connected'
  });
});

// Database check middleware
function requireDb(req, res, next) {
  if (!isDbConnected()) {
    return res.status(503).json({
      message: 'MongoDB is not connected'
    });
  }

  next();
}

// =====================================
// FULL APP SYNC ROUTE
// =====================================

app.get('/api/sync', requireDb, async (req, res) => {
  try {
    const records = await AppData.find({
      key: { $in: ALLOWED_KEYS }
    });

    const data = {};

    records.forEach((record) => {
      data[record.key] = record.value;
    });

    res.json({
      ok: true,
      data
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to sync data',
      error: error.message
    });
  }
});

// =====================================
// GET DATA
// =====================================

app.get('/api/data/:key', requireDb, async (req, res) => {
  try {
    const { key } = req.params;

    if (!ALLOWED_KEYS.includes(key)) {
      return res.status(400).json({
        message: 'Invalid data key'
      });
    }

    const record = await AppData.findOne({ key });

    res.json({
      key,
      value: record ? record.value : null
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to load data',
      error: error.message
    });
  }
});

// =====================================
// SAVE OR UPDATE DATA
// =====================================

app.put('/api/data/:key', requireDb, async (req, res) => {
  try {
    const { key } = req.params;

    if (!ALLOWED_KEYS.includes(key)) {
      return res.status(400).json({
        message: 'Invalid data key'
      });
    }

    const saved = await AppData.findOneAndUpdate(
      { key },
      { key, value: req.body.value },
      {
        new: true,
        upsert: true
      }
    );

    res.json({
      key: saved.key,
      value: saved.value
    });

  } catch (error) {
    res.status(400).json({
      message: 'Failed to save data',
      error: error.message
    });
  }
});

// =====================================
// PROJECT ROUTES
// =====================================

// Get all projects
app.get('/api/projects', requireDb, async (req, res) => {
  try {
    const projects = await Project.find()
      .sort({ createdAt: -1 });

    res.json(projects);

  } catch (error) {
    res.status(500).json({
      message: 'Failed to load projects',
      error: error.message
    });
  }
});

// Create project
app.post('/api/projects', requireDb, async (req, res) => {
  try {
    const project = await Project.create(req.body);

    res.status(201).json(project);

  } catch (error) {
    res.status(400).json({
      message: 'Failed to save project',
      error: error.message
    });
  }
});

// Update project
app.put('/api/projects/:id', requireDb, async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.json(updated);

  } catch (error) {
    res.status(400).json({
      message: 'Failed to update project',
      error: error.message
    });
  }
});

// Delete project
app.delete('/api/projects/:id', requireDb, async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(
      req.params.id
    );

    if (!deleted) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.json({
      message: 'Project deleted successfully'
    });

  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete project',
      error: error.message
    });
  }
});

// =====================================
// LOCAL SERVER + VERCEL
// =====================================

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(
      `BUILDTRACK backend running on port ${PORT}`
    );
  });
}

module.exports = app;