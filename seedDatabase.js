const mongoose  = require('mongoose');
const Tile      = require('./models/Tile');
const Supplier  = require('./models/Supplier');
const Customer  = require('./models/Customer');

/**
 * Seeds the database with 5 tiles, 3 suppliers, and 3 customers
 * if the collections are empty. Safe to call on every server start.
 */
const seedDatabase = async () => {
  try {
    const tileCount = await Tile.countDocuments();
    if (tileCount > 0) {
      console.log('ℹ️  Database already seeded. Skipping seed.');
      return;
    }

    console.log('🌱 Seeding database...');

    // ── 5 Sample Tiles ────────────────────────────────────────────────
    const tiles = await Tile.insertMany([
      { name: 'Royal White Glossy',   type: 'Ceramic',   size: '12x12', color: 'White',       brand: 'Kajaria',  pricePerBox: 850,  quantity: 120, reorderLevel: 20 },
      { name: 'Grey Marble Elite',    type: 'Marble',    size: '24x24', color: 'Grey',        brand: 'Somany',   pricePerBox: 2200, quantity: 5,   reorderLevel: 15 },
      { name: 'Ivory Vitrified Pro',  type: 'Vitrified', size: '32x32', color: 'Ivory',       brand: 'Asian',    pricePerBox: 1600, quantity: 80,  reorderLevel: 25 },
      { name: 'Blue Mosaic Dream',    type: 'Mosaic',    size: '18x18', color: 'Blue',        brand: 'AGL',      pricePerBox: 1100, quantity: 8,   reorderLevel: 20 },
      { name: 'Classic Porcelain',    type: 'Porcelain', size: '24x24', color: 'Beige',       brand: 'Nitco',    pricePerBox: 1950, quantity: 45,  reorderLevel: 30 },
    ]);

    // ── 3 Sample Suppliers ────────────────────────────────────────────
    await Supplier.insertMany([
      {
        name: 'Tile World Traders',
        phone: '9876543210',
        email: 'info@tileworldtraders.com',
        address: '12, Industrial Area, Sector 5',
        city: 'Ahmedabad',
        tilesSupplied: [tiles[0]._id, tiles[2]._id]
      },
      {
        name: 'Marble King Exports',
        phone: '9123456780',
        email: 'sales@marblekingexports.com',
        address: '45, Marble Street, Kishangarh',
        city: 'Ajmer',
        tilesSupplied: [tiles[1]._id]
      },
      {
        name: 'Premium Tile Hub',
        phone: '9988776655',
        email: 'contact@premiumtilehub.com',
        address: '78, Ceramics Park, Morbi',
        city: 'Rajkot',
        tilesSupplied: [tiles[3]._id, tiles[4]._id]
      }
    ]);

    // ── 3 Sample Customers ────────────────────────────────────────────
    await Customer.insertMany([
      { name: 'Ravi Sharma',   phone: '9001122334', address: '5, Gandhi Nagar, Jaipur' },
      { name: 'Priya Mehta',   phone: '9445566778', address: '22, MG Road, Pune' },
      { name: 'Suresh Patel',  phone: '9887766554', address: '8, Ring Road, Surat' },
    ]);

    console.log('✅ Database seeded successfully with 5 tiles, 3 suppliers, 3 customers.');
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
  }
};

module.exports = seedDatabase;
