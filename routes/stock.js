const express       = require('express');
const router        = express.Router();
const Tile          = require('../models/Tile');
const StockMovement = require('../models/StockMovement');

// GET all stock movements (full audit log)
router.get('/movements', async (req, res) => {
  try {
    const movements = await StockMovement.find()
      .populate('tileId', 'name brand size')
      .sort({ date: -1 });
    res.json(movements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST manual Stock IN
router.post('/in', async (req, res) => {
  try {
    const { tileId, quantity, date, note } = req.body;
    if (!tileId || !quantity || !date) {
      return res.status(400).json({ message: 'tileId, quantity and date are required' });
    }

    await Tile.findByIdAndUpdate(tileId, { $inc: { quantity: Number(quantity) } });
    const movement = await StockMovement.create({
      tileId,
      movementType: 'IN',
      quantity: Number(quantity),
      date,
      note: note || 'Manual stock IN'
    });

    res.status(201).json(movement);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST manual Stock OUT
router.post('/out', async (req, res) => {
  try {
    const { tileId, quantity, date, note } = req.body;
    if (!tileId || !quantity || !date) {
      return res.status(400).json({ message: 'tileId, quantity and date are required' });
    }

    const tile = await Tile.findById(tileId);
    if (!tile) return res.status(404).json({ message: 'Tile not found' });
    if (tile.quantity < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${tile.quantity} boxes` });
    }

    await Tile.findByIdAndUpdate(tileId, { $inc: { quantity: -Number(quantity) } });
    const movement = await StockMovement.create({
      tileId,
      movementType: 'OUT',
      quantity: Number(quantity),
      date,
      note: note || 'Manual stock OUT'
    });

    res.status(201).json(movement);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
