const express       = require('express');
const router        = express.Router();
const Sale          = require('../models/Sale');
const Tile          = require('../models/Tile');
const StockMovement = require('../models/StockMovement');

// GET all sales (populated)
router.get('/', async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate('customerId', 'name phone')
      .populate('tileId', 'name brand size')
      .sort({ date: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create sale — auto deducts tile quantity + logs StockMovement (OUT)
router.post('/', async (req, res) => {
  try {
    const { customerId, tileId, quantity, date } = req.body;

    // Check available stock
    const tile = await Tile.findById(tileId);
    if (!tile) return res.status(404).json({ message: 'Tile not found' });
    if (tile.quantity < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${tile.quantity} boxes` });
    }

    // Auto-calculate total amount
    const totalAmount = tile.pricePerBox * Number(quantity);

    // Create sale record
    const sale = new Sale({ customerId, tileId, quantity, totalAmount, date });
    const saved = await sale.save();

    // Deduct tile stock
    await Tile.findByIdAndUpdate(tileId, { $inc: { quantity: -Number(quantity) } });

    // Log stock movement
    await StockMovement.create({
      tileId,
      movementType: 'OUT',
      quantity: Number(quantity),
      date,
      note: `Sale to customer`
    });

    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
