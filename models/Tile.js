const mongoose = require('mongoose');

/**
 * Tile Model — represents a tile product in inventory.
 */
const tileSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  type:         { type: String, required: true, enum: ['Ceramic', 'Vitrified', 'Marble', 'Mosaic', 'Porcelain'] },
  size:         { type: String, required: true, enum: ['12x12', '18x18', '24x24', '32x32'] },
  color:        { type: String, required: true, trim: true },
  brand:        { type: String, required: true, trim: true },
  pricePerBox:  { type: Number, required: true, min: 0 },
  quantity:     { type: Number, default: 0, min: 0 },
  reorderLevel: { type: Number, default: 10, min: 0 },
  createdAt:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('Tile', tileSchema);
