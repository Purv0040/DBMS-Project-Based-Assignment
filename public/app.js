/* ═══════════════════════════════════════════════════════════════════════
   TileStock — app.js
   Single-file SPA controller for all modules:
   Dashboard | Tiles | Stock | Suppliers | Customers | Sales | Reports
   ═══════════════════════════════════════════════════════════════════════ */

'use strict';

// ── Base API URL ───────────────────────────────────────────────────────
const API = '/api';

// ── Current Section State ─────────────────────────────────────────────
let currentSection = 'dashboard';

// ══════════════════════════════════════════════════════════════════════
//  UTILITY HELPERS
// ══════════════════════════════════════════════════════════════════════

/** Format currency in INR */
const formatCurrency = (amount) =>
  '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Format date to readable string */
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** Generic API fetch helper */
async function apiFetch(endpoint, options = {}) {
  try {
    const res = await fetch(API + endpoint, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } catch (err) {
    throw err;
  }
}

// ── Toast Notifications ────────────────────────────────────────────────
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info';
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ── Modal Helpers ──────────────────────────────────────────────────────
function openModal(htmlContent) {
  document.getElementById('modalContent').innerHTML = htmlContent;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
  document.getElementById('modalContent').innerHTML = '';
}

// ── Custom Confirmation Dialog (replaces window.confirm which Chrome blocks) ──
function confirmDelete(itemName) {
  return new Promise((resolve) => {
    openModal(`
      <div style="text-align:center;padding:1rem 0">
        <div style="width:60px;height:60px;background:rgba(239,68,68,0.15);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;font-size:1.6rem;color:var(--danger)">
          <i class="fa-solid fa-trash"></i>
        </div>
        <div class="modal-title" style="margin-bottom:0.5rem">Confirm Delete</div>
        <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:1.5rem">
          Are you sure you want to delete<br/><strong style="color:var(--text-primary)">${itemName}</strong>?<br/>
          <span style="font-size:0.8rem">This action cannot be undone.</span>
        </p>
        <div style="display:flex;gap:0.75rem;justify-content:center">
          <button id="confirmYesBtn" class="btn btn-danger"><i class="fa-solid fa-trash"></i> Yes, Delete</button>
          <button id="confirmNoBtn"  class="btn btn-ghost">Cancel</button>
        </div>
      </div>
    `);
    document.getElementById('confirmYesBtn').addEventListener('click', () => { closeModal(); resolve(true); });
    document.getElementById('confirmNoBtn').addEventListener('click',  () => { closeModal(); resolve(false); });
  });
}

// ── Sidebar Active State ────────────────────────────────────────────────
function setActiveNav(section) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById(`nav-${section}`);
  if (el) el.classList.add('active');
  const titles = {
    dashboard: 'Dashboard', tiles: 'Tiles', stock: 'Stock',
    suppliers: 'Suppliers', customers: 'Customers', sales: 'Sales'
  };
  document.getElementById('pageTitle').textContent = titles[section] || section;
}

// ── Section Router ──────────────────────────────────────────────────────
async function loadSection(section) {
  currentSection = section;
  setActiveNav(section);
  const app = document.getElementById('app');
  app.innerHTML = `<div class="loading-spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>`;

  const map = {
    dashboard: renderDashboard,
    tiles:     renderTiles,
    stock:     renderStock,
    suppliers: renderSuppliers,
    customers: renderCustomers,
    sales:     renderSales
  };

  try {
    if (map[section]) await map[section]();
  } catch (err) {
    app.innerHTML = `<div class="card"><p style="color:var(--danger)"><i class="fa-solid fa-triangle-exclamation"></i> Failed to load section: ${err.message}</p></div>`;
  }
}

// ══════════════════════════════════════════════════════════════════════
//  1. DASHBOARD
// ══════════════════════════════════════════════════════════════════════
async function renderDashboard() {
  const app = document.getElementById('app');
  const summary = await apiFetch('/reports/sales-summary');

  app.innerHTML = `
    <!-- Summary Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fa-solid fa-border-all"></i></div>
        <div class="stat-info">
          <div class="stat-value">${summary.totalTiles}</div>
          <div class="stat-label">Total Tile Products</div>
        </div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon"><i class="fa-solid fa-indian-rupee-sign"></i></div>
        <div class="stat-info">
          <div class="stat-value">${formatCurrency(summary.totalStockValue)}</div>
          <div class="stat-label">Total Stock Value</div>
        </div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon"><i class="fa-solid fa-receipt"></i></div>
        <div class="stat-info">
          <div class="stat-value">${formatCurrency(summary.totalSalesAmount)}</div>
          <div class="stat-label">Total Sales</div>
        </div>
      </div>
      <div class="stat-card danger">
        <div class="stat-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="stat-info">
          <div class="stat-value">${summary.lowStockCount}</div>
          <div class="stat-label">Low Stock Alerts</div>
        </div>
      </div>
    </div>

    <div class="two-col-layout">
      <!-- Recent Sales -->
      <div class="card">
        <div class="card-title"><i class="fa-solid fa-receipt"></i> Recent Sales</div>
        ${summary.recentSales.length === 0 ? '<div class="empty-state"><i class="fa-solid fa-receipt"></i><p>No sales yet</p></div>' : `
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Customer</th><th>Tile</th><th>Qty</th><th>Amount</th><th>Date</th></tr></thead>
            <tbody>
              ${summary.recentSales.map(s => `
                <tr>
                  <td>${s.customerId?.name || '—'}</td>
                  <td>${s.tileId?.name || '—'}</td>
                  <td>${s.quantity}</td>
                  <td>${formatCurrency(s.totalAmount)}</td>
                  <td>${formatDate(s.date)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`}
      </div>

      <!-- Recent Purchases -->
      <div class="card">
        <div class="card-title"><i class="fa-solid fa-truck"></i> Recent Purchases</div>
        ${summary.recentPurchases.length === 0 ? '<div class="empty-state"><i class="fa-solid fa-truck"></i><p>No purchases yet</p></div>' : `
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Tile</th><th>Supplier</th><th>Qty</th><th>Cost/Box</th><th>Date</th></tr></thead>
            <tbody>
              ${summary.recentPurchases.map(p => `
                <tr>
                  <td>${p.tileId?.name || '—'}</td>
                  <td>${p.supplierId?.name || '—'}</td>
                  <td>${p.quantity}</td>
                  <td>${formatCurrency(p.costPerBox)}</td>
                  <td>${formatDate(p.date)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`}
      </div>
    </div>

    <!-- Top Selling Tile -->
    ${summary.topTile ? `
    <div class="card" style="max-width:400px">
      <div class="card-title"><i class="fa-solid fa-trophy"></i> Top Selling Tile</div>
      <div style="display:flex;align-items:center;gap:1rem;padding:0.5rem 0">
        <div style="width:48px;height:48px;background:rgba(245,158,11,0.15);border-radius:10px;display:flex;align-items:center;justify-content:center;color:#f59e0b;font-size:1.4rem">
          <i class="fa-solid fa-trophy"></i>
        </div>
        <div>
          <div style="font-weight:700;font-size:1rem">${summary.topTile.name}</div>
          <div style="color:var(--text-muted);font-size:0.82rem">${summary.topTile.brand} · ${summary.topTile.type}</div>
          <div style="color:var(--success);font-size:0.82rem;margin-top:2px">${summary.topTile.totalQtySold} boxes sold</div>
        </div>
      </div>
    </div>` : ''}
  `;
}

// ══════════════════════════════════════════════════════════════════════
//  2. TILES MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderTiles(filterType = '', filterBrand = '') {
  const app = document.getElementById('app');
  const params = new URLSearchParams();
  if (filterType)  params.set('type',  filterType);
  if (filterBrand) params.set('brand', filterBrand);
  const tiles = await apiFetch(`/tiles?${params}`);

  const typeBadge = { Ceramic:'badge-blue', Vitrified:'badge-green', Marble:'badge-yellow', Mosaic:'badge-pink', Porcelain:'badge-purple' };

  app.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa-solid fa-border-all"></i> Tile Catalogue</div>
      <button class="btn btn-primary" id="addTileBtn"><i class="fa-solid fa-plus"></i> Add Tile</button>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <select id="filterType">
        <option value="">All Types</option>
        ${['Ceramic','Vitrified','Marble','Mosaic','Porcelain'].map(t =>
          `<option value="${t}" ${t === filterType ? 'selected':''}>${t}</option>`).join('')}
      </select>
      <input type="text" id="filterBrand" placeholder="Search by brand..." value="${filterBrand}"/>
      <button class="btn btn-ghost" id="applyFilter"><i class="fa-solid fa-magnifying-glass"></i> Search</button>
      <button class="btn btn-ghost" id="clearFilter"><i class="fa-solid fa-xmark"></i> Clear</button>
    </div>

    <!-- Table -->
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table id="tilesTable">
          <thead>
            <tr>
              <th>#</th><th>Name</th><th>Type</th><th>Size</th>
              <th>Color</th><th>Brand</th><th>Price/Box</th>
              <th>Stock</th><th>Reorder</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${tiles.length === 0 ? `<tr><td colspan="10"><div class="empty-state"><i class="fa-solid fa-border-all"></i><p>No tiles found</p></div></td></tr>` :
              tiles.map((t, i) => `
                <tr class="${t.quantity < t.reorderLevel ? 'low-stock' : ''}">
                  <td>${i + 1}</td>
                  <td><strong>${t.name}</strong></td>
                  <td><span class="badge ${typeBadge[t.type] || 'badge-blue'}">${t.type}</span></td>
                  <td>${t.size}"</td>
                  <td>${t.color}</td>
                  <td>${t.brand}</td>
                  <td>${formatCurrency(t.pricePerBox)}</td>
                  <td>
                    ${t.quantity < t.reorderLevel
                      ? `<span style="color:var(--danger);font-weight:600"><i class="fa-solid fa-triangle-exclamation"></i> ${t.quantity}</span>`
                      : `<span style="color:var(--success);font-weight:600">${t.quantity}</span>`}
                  </td>
                  <td>${t.reorderLevel}</td>
                  <td>
                    <div style="display:flex;gap:0.4rem">
                      <button class="btn btn-sm btn-ghost" data-action="edit" data-id="${t._id}"><i class="fa-solid fa-pen"></i></button>
                      <button class="btn btn-sm btn-danger" data-action="delete" data-id="${t._id}" data-name="${t.name}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                  </td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Event listeners
  document.getElementById('addTileBtn').addEventListener('click', () => openTileModal());
  document.getElementById('applyFilter').addEventListener('click', () => {
    renderTiles(document.getElementById('filterType').value, document.getElementById('filterBrand').value);
  });
  document.getElementById('clearFilter').addEventListener('click', () => renderTiles());
  document.getElementById('filterBrand').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('applyFilter').click();
  });

  // Delegated click handler for edit/delete buttons in the tiles table
  document.getElementById('tilesTable').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id, name } = btn.dataset;
    if (action === 'edit')   await editTile(id);
    if (action === 'delete') await deleteTile(id, name);
  });
}

// Open Add/Edit Tile Modal
function openTileModal(tile = null) {
  const isEdit = !!tile;
  openModal(`
    <div class="modal-title">${isEdit ? '✏️ Edit Tile' : '➕ Add New Tile'}</div>
    <div class="form-grid">
      <div class="form-group">
        <label>Tile Name *</label>
        <input id="mTileName" type="text" placeholder="e.g. Royal White Glossy" value="${tile?.name || ''}"/>
      </div>
      <div class="form-group">
        <label>Type *</label>
        <select id="mTileType">
          ${['Ceramic','Vitrified','Marble','Mosaic','Porcelain'].map(t =>
            `<option value="${t}" ${tile?.type===t?'selected':''}>${t}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Size *</label>
        <select id="mTileSize">
          ${['12x12','18x18','24x24','32x32'].map(s =>
            `<option value="${s}" ${tile?.size===s?'selected':''}>${s}"</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Color *</label>
        <input id="mTileColor" type="text" placeholder="e.g. White" value="${tile?.color || ''}"/>
      </div>
      <div class="form-group">
        <label>Brand *</label>
        <input id="mTileBrand" type="text" placeholder="e.g. Kajaria" value="${tile?.brand || ''}"/>
      </div>
      <div class="form-group">
        <label>Price per Box (₹) *</label>
        <input id="mTilePrice" type="number" min="0" placeholder="850" value="${tile?.pricePerBox || ''}"/>
      </div>
      <div class="form-group">
        <label>Initial Stock Qty</label>
        <input id="mTileQty" type="number" min="0" placeholder="0" value="${tile?.quantity ?? ''}"/>
      </div>
      <div class="form-group">
        <label>Reorder Level</label>
        <input id="mTileReorder" type="number" min="0" placeholder="10" value="${tile?.reorderLevel ?? ''}"/>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="saveTileBtn">${isEdit ? 'Update Tile' : 'Add Tile'}</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);

  document.getElementById('saveTileBtn').addEventListener('click', async () => {
    const body = {
      name:         document.getElementById('mTileName').value.trim(),
      type:         document.getElementById('mTileType').value,
      size:         document.getElementById('mTileSize').value,
      color:        document.getElementById('mTileColor').value.trim(),
      brand:        document.getElementById('mTileBrand').value.trim(),
      pricePerBox:  parseFloat(document.getElementById('mTilePrice').value),
      quantity:     parseInt(document.getElementById('mTileQty').value) || 0,
      reorderLevel: parseInt(document.getElementById('mTileReorder').value) || 10,
    };
    if (!body.name || !body.color || !body.brand || isNaN(body.pricePerBox)) {
      return showToast('Please fill all required fields', 'error');
    }
    try {
      if (isEdit) {
        await apiFetch(`/tiles/${tile._id}`, { method: 'PUT', body: JSON.stringify(body) });
        showToast('Tile updated successfully!');
      } else {
        await apiFetch('/tiles', { method: 'POST', body: JSON.stringify(body) });
        showToast('Tile added successfully!');
      }
      closeModal();
      renderTiles();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function editTile(id) {
  const tile = await apiFetch(`/tiles/${id}`);
  openTileModal(tile);
}

async function deleteTile(id, name) {
  const confirmed = await confirmDelete(name);
  if (!confirmed) return;
  try {
    await apiFetch(`/tiles/${id}`, { method: 'DELETE' });
    showToast('Tile deleted.');
    renderTiles();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ══════════════════════════════════════════════════════════════════════
//  3. STOCK MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderStock(tab = 'view') {
  const app = document.getElementById('app');
  const [tiles, movements] = await Promise.all([
    apiFetch('/tiles'),
    apiFetch('/stock/movements')
  ]);

  const tileOpts = tiles.map(t => `<option value="${t._id}">[${t.quantity} boxes] ${t.name} — ${t.brand}</option>`).join('');

  app.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa-solid fa-warehouse"></i> Stock Management</div>
    </div>

    <div class="tab-bar">
      <button class="tab-btn ${tab==='view'?'active':''}" onclick="renderStock('view')">Current Stock</button>
      <button class="tab-btn ${tab==='in'?'active':''}" onclick="renderStock('in')">Stock IN</button>
      <button class="tab-btn ${tab==='out'?'active':''}" onclick="renderStock('out')">Stock OUT</button>
      <button class="tab-btn ${tab==='log'?'active':''}" onclick="renderStock('log')">Movement Log</button>
    </div>

    ${tab === 'view' ? `
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Tile</th><th>Brand</th><th>Type</th><th>Size</th><th>Qty (Boxes)</th><th>Reorder Level</th><th>Status</th></tr></thead>
          <tbody>
            ${tiles.length === 0 ? `<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-warehouse"></i><p>No tiles in inventory</p></div></td></tr>` :
              tiles.map((t,i) => `
                <tr class="${t.quantity < t.reorderLevel ? 'low-stock' : ''}">
                  <td>${i+1}</td>
                  <td><strong>${t.name}</strong></td>
                  <td>${t.brand}</td>
                  <td>${t.type}</td>
                  <td>${t.size}"</td>
                  <td style="font-weight:700;font-size:1rem">${t.quantity}</td>
                  <td>${t.reorderLevel}</td>
                  <td>${t.quantity < t.reorderLevel
                    ? '<span class="badge badge-red"><i class="fa-solid fa-triangle-exclamation"></i> Low Stock</span>'
                    : '<span class="badge badge-green"><i class="fa-solid fa-circle-check"></i> OK</span>'}</td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}

    ${tab === 'in' ? `
    <div class="card" style="max-width:560px">
      <div class="card-title"><i class="fa-solid fa-arrow-down" style="color:var(--success)"></i> Record Stock IN</div>
      <div class="form-grid">
        <div class="form-group" style="grid-column:1/-1">
          <label>Select Tile *</label>
          <select id="sInTile">${tileOpts}</select>
        </div>
        <div class="form-group">
          <label>Quantity Received *</label>
          <input id="sInQty" type="number" min="1" placeholder="e.g. 50"/>
        </div>
        <div class="form-group">
          <label>Date *</label>
          <input id="sInDate" type="date" value="${new Date().toISOString().split('T')[0]}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1">
          <label>Note</label>
          <input id="sInNote" type="text" placeholder="Optional note"/>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-success" id="stockInBtn"><i class="fa-solid fa-arrow-down"></i> Add Stock IN</button>
      </div>
    </div>` : ''}

    ${tab === 'out' ? `
    <div class="card" style="max-width:560px">
      <div class="card-title"><i class="fa-solid fa-arrow-up" style="color:var(--danger)"></i> Record Stock OUT</div>
      <div class="form-grid">
        <div class="form-group" style="grid-column:1/-1">
          <label>Select Tile *</label>
          <select id="sOutTile">${tileOpts}</select>
        </div>
        <div class="form-group">
          <label>Quantity Used/Sold *</label>
          <input id="sOutQty" type="number" min="1" placeholder="e.g. 10"/>
        </div>
        <div class="form-group">
          <label>Date *</label>
          <input id="sOutDate" type="date" value="${new Date().toISOString().split('T')[0]}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1">
          <label>Note</label>
          <input id="sOutNote" type="text" placeholder="Optional note"/>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-danger" id="stockOutBtn"><i class="fa-solid fa-arrow-up"></i> Record Stock OUT</button>
      </div>
    </div>` : ''}

    ${tab === 'log' ? `
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Tile</th><th>Type</th><th>Quantity</th><th>Date</th><th>Note</th></tr></thead>
          <tbody>
            ${movements.length === 0 ? `<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-clipboard-list"></i><p>No stock movements yet</p></div></td></tr>` :
              movements.map((m,i) => `
                <tr>
                  <td>${i+1}</td>
                  <td>${m.tileId?.name || '—'} <span style="font-size:0.78rem;color:var(--text-muted)">${m.tileId?.brand || ''}</span></td>
                  <td>${m.movementType === 'IN'
                    ? '<span class="badge badge-green">IN</span>'
                    : '<span class="badge badge-red">OUT</span>'}</td>
                  <td><strong>${m.quantity}</strong> boxes</td>
                  <td>${formatDate(m.date)}</td>
                  <td style="color:var(--text-muted)">${m.note || '—'}</td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}
  `;

  // Stock IN handler
  const stockInBtn = document.getElementById('stockInBtn');
  if (stockInBtn) {
    stockInBtn.addEventListener('click', async () => {
      const tileId  = document.getElementById('sInTile').value;
      const quantity = document.getElementById('sInQty').value;
      const date    = document.getElementById('sInDate').value;
      const note    = document.getElementById('sInNote').value;
      if (!tileId || !quantity || !date) return showToast('Tile, quantity and date are required', 'error');
      try {
        await apiFetch('/stock/in', { method: 'POST', body: JSON.stringify({ tileId, quantity, date, note }) });
        showToast('Stock IN recorded successfully!');
        renderStock('log');
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  // Stock OUT handler
  const stockOutBtn = document.getElementById('stockOutBtn');
  if (stockOutBtn) {
    stockOutBtn.addEventListener('click', async () => {
      const tileId  = document.getElementById('sOutTile').value;
      const quantity = document.getElementById('sOutQty').value;
      const date    = document.getElementById('sOutDate').value;
      const note    = document.getElementById('sOutNote').value;
      if (!tileId || !quantity || !date) return showToast('Tile, quantity and date are required', 'error');
      try {
        await apiFetch('/stock/out', { method: 'POST', body: JSON.stringify({ tileId, quantity, date, note }) });
        showToast('Stock OUT recorded successfully!');
        renderStock('log');
      } catch (err) { showToast(err.message, 'error'); }
    });
  }
}

// ══════════════════════════════════════════════════════════════════════
//  4. SUPPLIERS MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderSuppliers(tab = 'list') {
  const app = document.getElementById('app');
  const [suppliers, tiles] = await Promise.all([apiFetch('/suppliers'), apiFetch('/tiles')]);

  const tileOpts = tiles.map(t => `<option value="${t._id}">${t.name} — ${t.brand}</option>`).join('');

  app.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa-solid fa-truck"></i> Suppliers</div>
      <button class="btn btn-primary" id="addSupplierBtn"><i class="fa-solid fa-plus"></i> Add Supplier</button>
    </div>

    <div class="tab-bar">
      <button class="tab-btn ${tab==='list'?'active':''}" onclick="renderSuppliers('list')">All Suppliers</button>
      <button class="tab-btn ${tab==='purchase'?'active':''}" onclick="renderSuppliers('purchase')">Purchase Order</button>
    </div>

    ${tab === 'list' ? `
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Name</th><th>Phone</th><th>Email</th><th>City</th><th>Tiles Supplied</th><th>Actions</th></tr></thead>
          <tbody>
            ${suppliers.length === 0 ? `<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-truck"></i><p>No suppliers added yet</p></div></td></tr>` :
              suppliers.map((s,i) => `
                <tr>
                  <td>${i+1}</td>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.phone}</td>
                  <td style="color:var(--text-muted)">${s.email}</td>
                  <td>${s.city}</td>
                  <td>${s.tilesSupplied && s.tilesSupplied.length > 0
                    ? s.tilesSupplied.map(t => `<span class="badge badge-blue">${t.name}</span>`).join(' ')
                    : '<span style="color:var(--text-muted)">—</span>'}</td>
                  <td>
                    <button class="btn btn-sm btn-danger" data-action="delete" data-id="${s._id}" data-name="${s.name}"><i class="fa-solid fa-trash"></i></button>
                  </td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}

    ${tab === 'purchase' ? `
    <div class="card" style="max-width:600px">
      <div class="card-title"><i class="fa-solid fa-file-invoice"></i> Record Purchase Order</div>
      <div class="form-grid">
        <div class="form-group" style="grid-column:1/-1">
          <label>Supplier *</label>
          <select id="poSupplier">
            ${suppliers.map(s => `<option value="${s._id}">${s.name} — ${s.city}</option>`).join('')}
          </select>
        </div>
        <div class="form-group" style="grid-column:1/-1">
          <label>Tile *</label>
          <select id="poTile">${tileOpts}</select>
        </div>
        <div class="form-group">
          <label>Quantity *</label>
          <input id="poQty" type="number" min="1" placeholder="e.g. 100"/>
        </div>
        <div class="form-group">
          <label>Cost per Box (₹) *</label>
          <input id="poCost" type="number" min="0" placeholder="e.g. 750"/>
        </div>
        <div class="form-group" style="grid-column:1/-1">
          <label>Date *</label>
          <input id="poDate" type="date" value="${new Date().toISOString().split('T')[0]}"/>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" id="savePurchaseBtn"><i class="fa-solid fa-file-invoice"></i> Record Purchase</button>
      </div>
    </div>` : ''}
  `;

  document.getElementById('addSupplierBtn').addEventListener('click', () => openSupplierModal(tiles));

  // Delegated click handler for delete buttons in the suppliers table
  const suppTable = document.querySelector('#app table');
  if (suppTable && tab === 'list') {
    suppTable.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { id, name } = btn.dataset;
      await deleteSupplier(id, name);
    });
  }

  const savePurchaseBtn = document.getElementById('savePurchaseBtn');
  if (savePurchaseBtn) {
    savePurchaseBtn.addEventListener('click', async () => {
      const supplierId = document.getElementById('poSupplier').value;
      const tileId     = document.getElementById('poTile').value;
      const quantity   = document.getElementById('poQty').value;
      const costPerBox = document.getElementById('poCost').value;
      const date       = document.getElementById('poDate').value;
      if (!supplierId || !tileId || !quantity || !costPerBox || !date) return showToast('All fields are required', 'error');
      try {
        await apiFetch('/purchases', { method: 'POST', body: JSON.stringify({ supplierId, tileId, quantity, costPerBox, date }) });
        showToast('Purchase order recorded! Stock updated.');
        renderSuppliers('purchase');
      } catch (err) { showToast(err.message, 'error'); }
    });
  }
}

function openSupplierModal(tiles) {
  const tileCheckboxes = tiles.map(t => `
    <label style="display:flex;align-items:center;gap:0.5rem;padding:4px 0;cursor:pointer">
      <input type="checkbox" value="${t._id}" class="tileCheck"/>
      ${t.name} — ${t.brand}
    </label>`).join('');

  openModal(`
    <div class="modal-title">➕ Add New Supplier</div>
    <div class="form-grid">
      <div class="form-group"><label>Name *</label><input id="sName" type="text" placeholder="Supplier name"/></div>
      <div class="form-group"><label>Phone *</label><input id="sPhone" type="text" placeholder="Phone number"/></div>
      <div class="form-group"><label>Email *</label><input id="sEmail" type="email" placeholder="Email address"/></div>
      <div class="form-group"><label>City *</label><input id="sCity" type="text" placeholder="City"/></div>
      <div class="form-group" style="grid-column:1/-1"><label>Address *</label><input id="sAddress" type="text" placeholder="Full address"/></div>
    </div>
    <div class="form-group" style="margin-top:1rem">
      <label>Tiles Supplied (optional)</label>
      <div style="background:var(--bg-input);border:1px solid var(--border);border-radius:8px;padding:0.75rem;max-height:150px;overflow-y:auto">
        ${tileCheckboxes}
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="saveSupplierBtn">Add Supplier</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);

  document.getElementById('saveSupplierBtn').addEventListener('click', async () => {
    const name    = document.getElementById('sName').value.trim();
    const phone   = document.getElementById('sPhone').value.trim();
    const email   = document.getElementById('sEmail').value.trim();
    const city    = document.getElementById('sCity').value.trim();
    const address = document.getElementById('sAddress').value.trim();
    const tilesSupplied = [...document.querySelectorAll('.tileCheck:checked')].map(c => c.value);
    if (!name || !phone || !email || !city || !address) return showToast('Please fill all required fields', 'error');
    try {
      await apiFetch('/suppliers', { method: 'POST', body: JSON.stringify({ name, phone, email, city, address, tilesSupplied }) });
      showToast('Supplier added successfully!');
      closeModal();
      renderSuppliers();
    } catch (err) { showToast(err.message, 'error'); }
  });
}

async function deleteSupplier(id, name) {
  const confirmed = await confirmDelete(name);
  if (!confirmed) return;
  try {
    await apiFetch(`/suppliers/${id}`, { method: 'DELETE' });
    showToast('Supplier deleted.');
    renderSuppliers();
  } catch (err) { showToast(err.message, 'error'); }
}

// ══════════════════════════════════════════════════════════════════════
//  5. CUSTOMERS MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderCustomers() {
  const app = document.getElementById('app');
  const customers = await apiFetch('/customers');

  app.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa-solid fa-users"></i> Customers</div>
      <button class="btn btn-primary" id="addCustomerBtn"><i class="fa-solid fa-plus"></i> Add Customer</button>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Name</th><th>Phone</th><th>Address</th><th>Actions</th></tr></thead>
          <tbody>
            ${customers.length === 0 ? `<tr><td colspan="5"><div class="empty-state"><i class="fa-solid fa-users"></i><p>No customers yet</p></div></td></tr>` :
              customers.map((c,i) => `
                <tr>
                  <td>${i+1}</td>
                  <td><strong>${c.name}</strong></td>
                  <td>${c.phone}</td>
                  <td style="color:var(--text-muted)">${c.address}</td>
                  <td style="display:flex;gap:0.4rem">
                    <button class="btn btn-sm btn-ghost" data-action="edit" data-id="${c._id}"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-danger" data-action="delete" data-id="${c._id}" data-name="${c.name}"><i class="fa-solid fa-trash"></i></button>
                  </td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('addCustomerBtn').addEventListener('click', () => openCustomerModal());

  // Delegated click handler for edit/delete buttons in the customers table
  document.querySelector('#app table').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id, name } = btn.dataset;
    if (action === 'edit')   await editCustomer(id);
    if (action === 'delete') await deleteCustomer(id, name);
  });
}

function openCustomerModal(customer = null) {
  const isEdit = !!customer;
  openModal(`
    <div class="modal-title">${isEdit ? '✏️ Edit Customer' : '➕ Add Customer'}</div>
    <div class="form-grid">
      <div class="form-group" style="grid-column:1/-1"><label>Full Name *</label><input id="cName" type="text" placeholder="Customer name" value="${customer?.name||''}"/></div>
      <div class="form-group"><label>Phone *</label><input id="cPhone" type="text" placeholder="Phone number" value="${customer?.phone||''}"/></div>
      <div class="form-group" style="grid-column:1/-1"><label>Address *</label><input id="cAddress" type="text" placeholder="Full address" value="${customer?.address||''}"/></div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="saveCustomerBtn">${isEdit ? 'Update Customer' : 'Add Customer'}</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);

  document.getElementById('saveCustomerBtn').addEventListener('click', async () => {
    const name    = document.getElementById('cName').value.trim();
    const phone   = document.getElementById('cPhone').value.trim();
    const address = document.getElementById('cAddress').value.trim();
    if (!name || !phone || !address) return showToast('All fields are required', 'error');
    try {
      if (isEdit) {
        await apiFetch(`/customers/${customer._id}`, { method: 'PUT', body: JSON.stringify({ name, phone, address }) });
        showToast('Customer updated!');
      } else {
        await apiFetch('/customers', { method: 'POST', body: JSON.stringify({ name, phone, address }) });
        showToast('Customer added!');
      }
      closeModal(); renderCustomers();
    } catch (err) { showToast(err.message, 'error'); }
  });
}

async function editCustomer(id) {
  const c = await apiFetch(`/customers/${id}`);
  openCustomerModal(c);
}

async function deleteCustomer(id, name) {
  const confirmed = await confirmDelete(name);
  if (!confirmed) return;
  try {
    await apiFetch(`/customers/${id}`, { method: 'DELETE' });
    showToast('Customer deleted.'); renderCustomers();
  } catch (err) { showToast(err.message, 'error'); }
}

// ══════════════════════════════════════════════════════════════════════
//  6. SALES MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderSales() {
  const app = document.getElementById('app');
  const [sales, tiles, customers] = await Promise.all([
    apiFetch('/sales'),
    apiFetch('/tiles'),
    apiFetch('/customers')
  ]);

  const tileOpts = tiles.map(t =>
    `<option value="${t._id}" data-price="${t.pricePerBox}">${t.name} — ${t.brand} (₹${t.pricePerBox}/box, ${t.quantity} left)</option>`).join('');
  const custOpts = customers.map(c =>
    `<option value="${c._id}">${c.name} — ${c.phone}</option>`).join('');

  app.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa-solid fa-receipt"></i> Sales & Invoices</div>
    </div>

    <!-- Create Sale Form -->
    <div class="card" style="margin-bottom:1.5rem">
      <div class="card-title"><i class="fa-solid fa-file-invoice-dollar"></i> Create New Sale</div>
      <div class="form-grid">
        <div class="form-group">
          <label>Customer *</label>
          <select id="saleCustomer">${custOpts || '<option>No customers</option>'}</select>
        </div>
        <div class="form-group">
          <label>Tile *</label>
          <select id="saleTile" onchange="updateSaleTotal()">${tileOpts || '<option>No tiles</option>'}</select>
        </div>
        <div class="form-group">
          <label>Quantity (Boxes) *</label>
          <input id="saleQty" type="number" min="1" placeholder="e.g. 10" oninput="updateSaleTotal()"/>
        </div>
        <div class="form-group">
          <label>Date *</label>
          <input id="saleDate" type="date" value="${new Date().toISOString().split('T')[0]}"/>
        </div>
        <div class="form-group">
          <label>Total Amount (Auto)</label>
          <input id="saleTotal" type="text" placeholder="Select tile and quantity" readonly style="background:var(--bg-dark);color:var(--success);font-weight:700"/>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-success" id="createSaleBtn"><i class="fa-solid fa-receipt"></i> Create Sale</button>
      </div>
    </div>

    <!-- Sales Table -->
    <div class="card" style="padding:0">
      <div style="padding:1rem 1.25rem;font-weight:600;font-size:0.95rem;border-bottom:1px solid var(--border)">
        <i class="fa-solid fa-list" style="color:var(--accent)"></i> All Sales
      </div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Customer</th><th>Tile</th><th>Qty</th><th>Total Amount</th><th>Date</th></tr></thead>
          <tbody>
            ${sales.length === 0 ? `<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-receipt"></i><p>No sales recorded yet</p></div></td></tr>` :
              sales.map((s,i) => `
                <tr>
                  <td>${i+1}</td>
                  <td><strong>${s.customerId?.name || '—'}</strong><br/><span style="font-size:0.78rem;color:var(--text-muted)">${s.customerId?.phone || ''}</span></td>
                  <td>${s.tileId?.name || '—'}<br/><span style="font-size:0.78rem;color:var(--text-muted)">${s.tileId?.brand || ''}</span></td>
                  <td>${s.quantity} boxes</td>
                  <td style="color:var(--success);font-weight:700">${formatCurrency(s.totalAmount)}</td>
                  <td>${formatDate(s.date)}</td>
                </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('createSaleBtn').addEventListener('click', async () => {
    const customerId = document.getElementById('saleCustomer').value;
    const tileId     = document.getElementById('saleTile').value;
    const quantity   = document.getElementById('saleQty').value;
    const date       = document.getElementById('saleDate').value;
    if (!customerId || !tileId || !quantity || !date) return showToast('All fields are required', 'error');
    if (parseInt(quantity) < 1) return showToast('Quantity must be at least 1', 'error');
    try {
      await apiFetch('/sales', { method: 'POST', body: JSON.stringify({ customerId, tileId, quantity, date }) });
      showToast('Sale recorded! Stock deducted automatically.');
      renderSales();
    } catch (err) { showToast(err.message, 'error'); }
  });
}

// Auto-calculate total amount when quantity or tile changes
window.updateSaleTotal = function() {
  const tileSelect = document.getElementById('saleTile');
  const qty = parseFloat(document.getElementById('saleQty')?.value) || 0;
  const selectedOpt = tileSelect?.options[tileSelect.selectedIndex];
  const price = parseFloat(selectedOpt?.dataset.price) || 0;
  const totalEl = document.getElementById('saleTotal');
  if (totalEl) totalEl.value = qty > 0 && price > 0 ? formatCurrency(qty * price) : '';
};

// ══════════════════════════════════════════════════════════════════════
//  7. REPORTS MODULE
// ══════════════════════════════════════════════════════════════════════
async function renderReports() {
  const app = document.getElementById('app');
  const [summary, lowStock] = await Promise.all([
    apiFetch('/reports/sales-summary'),
    apiFetch('/reports/low-stock')
  ]);

  app.innerHTML = `
    <div class="section-title" style="margin-bottom:1.5rem"><i class="fa-solid fa-chart-bar"></i> Reports & Analytics</div>

    <!-- Summary Cards -->
    <div class="cards-grid" style="margin-bottom:2rem">
      <div class="stat-card">
        <div class="stat-icon"><i class="fa-solid fa-border-all"></i></div>
        <div class="stat-info"><div class="stat-value">${summary.totalTiles}</div><div class="stat-label">Total Tile SKUs</div></div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon"><i class="fa-solid fa-indian-rupee-sign"></i></div>
        <div class="stat-info"><div class="stat-value">${formatCurrency(summary.totalStockValue)}</div><div class="stat-label">Stock Value</div></div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon"><i class="fa-solid fa-receipt"></i></div>
        <div class="stat-info"><div class="stat-value">${formatCurrency(summary.totalSalesAmount)}</div><div class="stat-label">All-Time Sales</div></div>
      </div>
      <div class="stat-card danger">
        <div class="stat-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="stat-info"><div class="stat-value">${summary.lowStockCount}</div><div class="stat-label">Low Stock Items</div></div>
      </div>
    </div>

    <div class="two-col-layout">
      <!-- Low Stock Alert -->
      <div class="card">
        <div class="card-title" style="color:var(--danger)"><i class="fa-solid fa-triangle-exclamation"></i> Low Stock Alert</div>
        ${lowStock.length === 0
          ? '<div class="empty-state"><i class="fa-solid fa-circle-check" style="color:var(--success)"></i><p>All stock levels are healthy!</p></div>'
          : `<div class="table-wrapper">
              <table>
                <thead><tr><th>Tile</th><th>Brand</th><th>Current Qty</th><th>Reorder Level</th></tr></thead>
                <tbody>
                  ${lowStock.map(t => `
                    <tr class="low-stock">
                      <td><strong>${t.name}</strong></td>
                      <td>${t.brand}</td>
                      <td style="color:var(--danger);font-weight:700">${t.quantity}</td>
                      <td>${t.reorderLevel}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>`}
      </div>

      <!-- Top Selling Tile -->
      <div class="card">
        <div class="card-title"><i class="fa-solid fa-trophy" style="color:var(--warning)"></i> Top Selling Tile</div>
        ${summary.topTile
          ? `<div style="padding:1rem 0">
              <div style="font-size:1.2rem;font-weight:700;margin-bottom:0.25rem">${summary.topTile.name}</div>
              <div style="color:var(--text-muted);margin-bottom:0.5rem">${summary.topTile.brand} · ${summary.topTile.type}</div>
              <div class="badge badge-yellow" style="font-size:0.9rem;padding:6px 14px">
                <i class="fa-solid fa-box"></i> ${summary.topTile.totalQtySold} Boxes Sold
              </div>
            </div>`
          : '<div class="empty-state"><i class="fa-solid fa-receipt"></i><p>No sales data yet</p></div>'}

        <!-- Recent 5 Sales -->
        <div style="margin-top:1.25rem">
          <div style="font-weight:600;font-size:0.88rem;color:var(--text-muted);margin-bottom:0.75rem;text-transform:uppercase;letter-spacing:0.5px">Recent 5 Sales</div>
          ${summary.recentSales.length === 0
            ? '<p style="color:var(--text-muted);font-size:0.85rem">No sales yet</p>'
            : summary.recentSales.map(s => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--border);font-size:0.85rem">
                  <div>
                    <strong>${s.tileId?.name || '—'}</strong>
                    <span style="color:var(--text-muted)"> → ${s.customerId?.name || '—'}</span>
                  </div>
                  <div style="color:var(--success);font-weight:600">${formatCurrency(s.totalAmount)}</div>
                </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- Recent 5 Purchases -->
    <div class="card">
      <div class="card-title"><i class="fa-solid fa-truck"></i> Recent 5 Purchases</div>
      ${summary.recentPurchases.length === 0
        ? '<div class="empty-state"><i class="fa-solid fa-truck"></i><p>No purchases yet</p></div>'
        : `<div class="table-wrapper">
            <table>
              <thead><tr><th>Tile</th><th>Supplier</th><th>Qty</th><th>Cost/Box</th><th>Total</th><th>Date</th></tr></thead>
              <tbody>
                ${summary.recentPurchases.map(p => `
                  <tr>
                    <td>${p.tileId?.name || '—'}</td>
                    <td>${p.supplierId?.name || '—'}</td>
                    <td>${p.quantity} boxes</td>
                    <td>${formatCurrency(p.costPerBox)}</td>
                    <td style="color:var(--warning);font-weight:600">${formatCurrency(p.quantity * p.costPerBox)}</td>
                    <td>${formatDate(p.date)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
    </div>
  `;
}

// ══════════════════════════════════════════════════════════════════════
//  SIDEBAR & NAVIGATION INIT
// ══════════════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Sidebar navigation
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const section = link.dataset.section;
      // Close mobile sidebar
      document.getElementById('sidebar').classList.remove('open');
      loadSection(section);
    });
  });

  // Mobile toggle
  document.getElementById('mobileToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // Sidebar close button (mobile)
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });

  // Close modal on overlay click
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  // Close modal button
  document.getElementById('modalClose').addEventListener('click', closeModal);

  // Load default section
  loadSection('dashboard');
});

// ══════════════════════════════════════════════════════════════════════
//  GLOBAL BINDINGS — expose all functions used in onclick="" attributes
//  to the window object so they work from dynamically generated HTML
// ══════════════════════════════════════════════════════════════════════
window.editTile        = editTile;
window.deleteTile      = deleteTile;
window.renderStock     = renderStock;
window.renderSuppliers = renderSuppliers;
window.deleteSupplier  = deleteSupplier;
window.editCustomer    = editCustomer;
window.deleteCustomer  = deleteCustomer;
window.closeModal      = closeModal;
