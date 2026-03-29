const mongoose = require('mongoose');

/**
 * Purchase Model — records a purchase order from a supplier.
 * On creation, the backend auto-increments the tile's quantity.
 */
const purchaseSchema = new mongoose.Schema({
  tileId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Tile',     required: true },
  supplierId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  quantity:    { type: Number, required: true, min: 1 },
  costPerBox:  { type: Number, required: true, min: 0 },
  date:        { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Purchase', purchaseSchema);
