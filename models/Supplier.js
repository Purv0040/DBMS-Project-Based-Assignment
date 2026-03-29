const mongoose = require('mongoose');

/**
 * Supplier Model — represents a tile supplier/vendor.
 */
const supplierSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  phone:         { type: String, required: true, trim: true },
  email:         { type: String, required: true, trim: true, lowercase: true },
  address:       { type: String, required: true, trim: true },
  city:          { type: String, required: true, trim: true },
  tilesSupplied: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tile' }]
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
