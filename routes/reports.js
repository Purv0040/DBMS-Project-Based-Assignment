const express = require('express');
const router  = express.Router();
const Tile    = require('../models/Tile');
const Sale    = require('../models/Sale');
const Purchase = require('../models/Purchase');

// GET /api/reports/low-stock — tiles where quantity < reorderLevel
router.get('/low-stock', async (req, res) => {
  try {
    const tiles = await Tile.find({ $expr: { $lt: ['$quantity', '$reorderLevel'] } });
    res.json(tiles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/sales-summary — total sales, top tile, recent activity
router.get('/sales-summary', async (req, res) => {
  try {
    // Total sales amount (all time)
    const totalResult = await Sale.aggregate([
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalSalesAmount = totalResult.length > 0 ? totalResult[0].total : 0;

    // Top selling tile
    const topTileResult = await Sale.aggregate([
      { $group: { _id: '$tileId', totalQty: { $sum: '$quantity' } } },
      { $sort: { totalQty: -1 } },
      { $limit: 1 }
    ]);
    let topTile = null;
    if (topTileResult.length > 0) {
      topTile = await Tile.findById(topTileResult[0]._id, 'name brand type');
      if (topTile) topTile = { ...topTile.toObject(), totalQtySold: topTileResult[0].totalQty };
    }

    // Recent 5 purchases
    const recentPurchases = await Purchase.find()
      .populate('tileId', 'name brand')
      .populate('supplierId', 'name')
      .sort({ date: -1 })
      .limit(5);

    // Recent 5 sales
    const recentSales = await Sale.find()
      .populate('tileId', 'name brand')
      .populate('customerId', 'name')
      .sort({ date: -1 })
      .limit(5);

    // Total tiles count
    const totalTiles = await Tile.countDocuments();

    // Total stock value (sum of quantity * pricePerBox)
    const stockValueResult = await Tile.aggregate([
      { $group: { _id: null, value: { $sum: { $multiply: ['$quantity', '$pricePerBox'] } } } }
    ]);
    const totalStockValue = stockValueResult.length > 0 ? stockValueResult[0].value : 0;

    // Low stock count
    const lowStockCount = await Tile.countDocuments({ $expr: { $lt: ['$quantity', '$reorderLevel'] } });

    res.json({
      totalSalesAmount,
      topTile,
      recentPurchases,
      recentSales,
      totalTiles,
      totalStockValue,
      lowStockCount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
