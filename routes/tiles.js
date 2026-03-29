const express = require('express');
const router  = express.Router();
const Tile    = require('../models/Tile');

// GET all tiles (with optional search by type/brand)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type)  filter.type  = req.query.type;
    if (req.query.brand) filter.brand = new RegExp(req.query.brand, 'i');
    const tiles = await Tile.find(filter).sort({ createdAt: -1 });
    res.json(tiles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single tile
router.get('/:id', async (req, res) => {
  try {
    const tile = await Tile.findById(req.params.id);
    if (!tile) return res.status(404).json({ message: 'Tile not found' });
    res.json(tile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create tile
router.post('/', async (req, res) => {
  try {
    const tile = new Tile(req.body);
    const saved = await tile.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update tile
router.put('/:id', async (req, res) => {
  try {
    const tile = await Tile.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!tile) return res.status(404).json({ message: 'Tile not found' });
    res.json(tile);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE tile
router.delete('/:id', async (req, res) => {
  try {
    const tile = await Tile.findByIdAndDelete(req.params.id);
    if (!tile) return res.status(404).json({ message: 'Tile not found' });
    res.json({ message: 'Tile deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
