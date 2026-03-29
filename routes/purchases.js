const express       = require('express');
const router        = express.Router();
const Purchase      = require('../models/Purchase');
const Tile          = require('../models/Tile');
const StockMovement = require('../models/StockMovement');

// GET all purchases (populated)
router.get('/', async (req, res) => {
  try {
    const purchases = await Purchase.find()
      .populate('tileId', 'name brand size')
      .populate('supplierId', 'name city')
      .sort({ date: -1 });
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create purchase — auto increases tile quantity + logs StockMovement (IN)
router.post('/', async (req, res) => {
  try {
    const { tileId, supplierId, quantity, costPerBox, date } = req.body;

    // Create the purchase record
    const purchase = new Purchase({ tileId, supplierId, quantity, costPerBox, date });
    const saved = await purchase.save();

    // Increase tile stock quantity
    await Tile.findByIdAndUpdate(tileId, { $inc: { quantity: Number(quantity) } });

    // Log stock movement
    await StockMovement.create({
      tileId,
      movementType: 'IN',
      quantity: Number(quantity),
      date,
      note: `Purchase from supplier`
    });

    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
