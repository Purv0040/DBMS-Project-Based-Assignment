const mongoose = require('mongoose');

/**
 * StockMovement Model — audit log for every stock IN/OUT event.
 */
const stockMovementSchema = new mongoose.Schema({
  tileId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Tile', required: true },
  movementType: { type: String, required: true, enum: ['IN', 'OUT'] },
  quantity:     { type: Number, required: true, min: 1 },
  date:         { type: Date, required: true },
  note:         { type: String, trim: true, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
