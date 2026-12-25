const mongoose = require('mongoose');

// Simple schema for construction projects
const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    mobile: { type: String, default: '' },
    address: { type: String, default: '' },
    length: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    floors: { type: Number, default: 1 },
    startDate: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Planning', 'Running', 'Completed'],
      default: 'Planning'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
