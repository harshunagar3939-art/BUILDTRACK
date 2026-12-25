const mongoose = require('mongoose');

// Simple key-value storage for floors, materials, payments, expenses, etc.
const appDataSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AppData', appDataSchema);
