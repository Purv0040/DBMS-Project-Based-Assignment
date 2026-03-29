const mongoose = require('mongoose');

/**
 * Sale Model — records a sale/invoice.
 * On creation, the backend auto-deducts the tile's quantity.
 */
const saleSchema = new mongoose.Schema({
  customerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  tileId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Tile',     required: true },
  quantity:    { type: Number, required: true, min: 1 },
  totalAmount: { type: Number, required: true, min: 0 },
  date:        { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
