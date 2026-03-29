const mongoose = require('mongoose');

/**
 * Customer Model — represents a buyer/client.
 */
const customerSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  phone:   { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
