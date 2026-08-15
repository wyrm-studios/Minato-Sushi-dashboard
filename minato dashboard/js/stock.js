/**
 * MINATO SUSHI — stock.js
 * Stock management module
 */

const StockModule = (() => {
  let currentFilter = 'all';
  let currentSearch = '';
  let sortKey = 'name';
  let sortDir = 1;
  let page = 1;
  const perPage = 12;

  function getData() { return Storage.get('stock') || []; }
  async function saveData(d) { await Storage.set('stock', d); }

  function computeStatus(item) {
    if (item.quantity <= 0) return 'OUT_OF_STOCK';
    if (item.quantity <= item.minThreshold) return 'LOW_STOCK';
    return 'IN_STOCK';
  }

  function getFiltered() {
    let data = getData().map(i => ({ ...i, status: computeStatus(i) }));
    if (currentFilter !== 'all') {
      if (['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'].includes(currentFilter)) {
        data = data.filter(i => i.status === currentFilter);
      } else {
        data = data.filter(i => i.category === currentFilter);
      }
    }
    if (currentSearch) {
      const q = currentSearch.toLowerCase();
      data = data.filter(i => ((i.name || '') + (i.supplier || '') + (i.category || '')).toLowerCase().includes(q));
    }
    data.sort((a, b) => {
      let va = a[sortKey] ?? '';
      let vb = b[sortKey] ?? '';
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      return va < vb ? -sortDir : va > vb ? sortDir : 0;
    });
    return data;
  }

  const DEFAULT_STOCK_CATS = [
    "Fish & Seafood",
    "Rice & Dry Goods",
    "Vegetables & Fruits",
    "Sauces & Seasonings",
    "Dairy & Extras",
    "Packaging"
  ];

  let viewMode = 'table'; // 'table' | 'whats_left'

  function setViewMode(mode) {
    viewMode = mode;
    render();
  }

  function render() {
    const container = document.getElementById('moduleContent');
    const settings = Storage.get('settings') || {};
    const categories = (settings.categories?.stock && settings.categories.stock.length > 0) ? settings.categories.stock : DEFAULT_STOCK_CATS;
    const data = getData().map(i => ({ ...i, status: computeStatus(i) }));
    const lowCount = data.filter(i => i.status === 'LOW_STOCK').length;
    const outCount = data.filter(i => i.status === 'OUT_OF_STOCK').length;
    const inCount = data.filter(i => i.status === 'IN_STOCK').length;
    const expiryCount = data.filter(i => {
      if (!i.expiryDate) return false;
      return new Date(i.expiryDate) <= new Date(Date.now() + 3 * 86400000);
    }).length;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">📦 Stock Management</div>
          <div class="page-subtitle">${data.length} items · ${inCount} in stock · ${lowCount} low · ${outCount} out of stock</div>
        </div>
        <div class="page-actions">
          <div class="flex gap-1" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-sm);padding:2px">
            <button class="btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}" onclick="StockModule.setViewMode('table')">📑 Table</button>
            <button class="btn btn-sm ${viewMode === 'whats_left' ? 'btn-primary' : 'btn-ghost'}" onclick="StockModule.setViewMode('whats_left')">📊 What's Left / What's Not</button>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="StockModule.takeSnapshot()">📋 Snapshot</button>
          <button class="btn btn-primary btn-sm" onclick="StockModule.openAddModal()">+ Add Item</button>
        </div>
      </div>

      ${lowCount > 0 || outCount > 0 || expiryCount > 0 ? `
      <div class="mb-4">
        ${outCount > 0 ? `<div class="alert-item alert-danger"><div class="alert-item-icon">❌</div><div><div class="alert-item-text">${outCount} item(s) are completely out of stock</div></div></div>` : ''}
        ${lowCount > 0 ? `<div class="alert-item alert-warning"><div class="alert-item-icon">⚠️</div><div><div class="alert-item-text">${lowCount} item(s) are running low — consider restocking</div></div></div>` : ''}
        ${expiryCount > 0 ? `<div class="alert-item alert-warning"><div class="alert-item-icon">⏰</div><div><div class="alert-item-text">${expiryCount} item(s) expiring within 3 days</div></div></div>` : ''}
      </div>` : ''}

      ${viewMode === 'whats_left' ? `
        <div class="grid-2 mb-6">
          <!-- WHAT'S OUT / LOW -->
          <div class="card" style="border-top:3px solid var(--color-salmon)">
            <div class="card-header"><div class="card-title">⚠️ What's Low & What's Out (${lowCount + outCount})</div></div>
            <div class="card-body">
              ${data.filter(i => i.status !== 'IN_STOCK').map(item => `
                <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border-light)">
                  <div class="flex justify-between items-center mb-1">
                    <strong class="text-sm">${UI.escapeHtml(item.name)}</strong>
                    <span class="badge ${item.status === 'OUT_OF_STOCK' ? 'badge-red' : 'badge-gold'}">${item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'LOW STOCK'}</span>
                  </div>
                  <div class="progress-bar-track mb-1" style="height:8px">
                    <div class="progress-bar-fill ${item.status === 'OUT_OF_STOCK' ? 'progress-salmon' : 'progress-gold'}" style="width:${Math.max(4, Math.min(100, (item.quantity / (item.minThreshold * 2 || 1)) * 100))}%"></div>
                  </div>
                  <div class="flex justify-between text-xs text-muted">
                    <span>Have: <strong>${item.quantity} ${item.unit}</strong></span>
                    <span>Min Needed: ${item.minThreshold} ${item.unit}</span>
                    <button class="btn btn-sm btn-secondary" style="padding:2px 8px;font-size:0.7rem" onclick="StockModule.openRestock('${item.id}')">+ Restock</button>
                  </div>
                </div>
              `).join('')}
              ${lowCount + outCount === 0 ? '<div class="empty-state" style="padding:20px"><div class="empty-state-icon">✅</div><div class="text-muted text-sm">Nothing is low or out of stock!</div></div>' : ''}
            </div>
          </div>

          <!-- WHAT'S PLENTIFUL -->
          <div class="card" style="border-top:3px solid var(--color-wasabi)">
            <div class="card-header"><div class="card-title">✅ What's Plentiful & Ready (${inCount})</div></div>
            <div class="card-body">
              ${data.filter(i => i.status === 'IN_STOCK').map(item => `
                <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border-light)">
                  <div class="flex justify-between items-center mb-1">
                    <strong class="text-sm">${UI.escapeHtml(item.name)}</strong>
                    <span class="badge badge-wasabi">${item.quantity} ${item.unit}</span>
                  </div>
                  <div class="progress-bar-track mb-1" style="height:8px">
                    <div class="progress-bar-fill progress-wasabi" style="width:${Math.min(100, Math.max(15, (item.quantity / (item.minThreshold * 3 || 1)) * 100))}%"></div>
                  </div>
                  <div class="flex justify-between text-xs text-muted">
                    <span>Category: ${item.category}</span>
                    <span>Expiry: ${item.expiryDate || 'N/A'}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : `
        <div class="table-wrapper">
          <div class="table-controls">
            <div class="table-search">
              <span class="table-search-icon">🔍</span>
              <input type="text" placeholder="Search ingredients..." id="stockSearch" value="${UI.escapeHtml(currentSearch)}">
            </div>
            <div class="table-filters">
              <select class="filter-select" id="stockCategoryFilter">
                <option value="all">All Categories</option>
                ${categories.map(c => `<option value="${c}" ${currentFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
                <option value="IN_STOCK" ${currentFilter === 'IN_STOCK' ? 'selected' : ''}>✅ In Stock</option>
                <option value="LOW_STOCK" ${currentFilter === 'LOW_STOCK' ? 'selected' : ''}>⚠️ Low Stock</option>
                <option value="OUT_OF_STOCK" ${currentFilter === 'OUT_OF_STOCK' ? 'selected' : ''}>❌ Out of Stock</option>
              </select>
            </div>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th onclick="StockModule.sort('name')">Item Name</th>
                <th onclick="StockModule.sort('category')">Category</th>
                <th onclick="StockModule.sort('quantity')">Quantity</th>
                <th onclick="StockModule.sort('minThreshold')">Min Alert</th>
                <th onclick="StockModule.sort('costPerUnit')">Cost/Unit</th>
                <th onclick="StockModule.sort('supplier')">Supplier</th>
                <th onclick="StockModule.sort('expiryDate')">Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="stockTableBody"></tbody>
          </table>
          <div id="stockPagination" class="pagination"></div>
        </div>
      `}
    `;

    if (viewMode === 'table') {
      renderTable();
      document.getElementById('stockSearch')?.addEventListener('input', UI.debounce(e => {
        currentSearch = e.target.value; page = 1; renderTable();
      }));
      document.getElementById('stockCategoryFilter')?.addEventListener('change', e => {
        currentFilter = e.target.value; page = 1; renderTable();
      });
    }
  }

  function renderTable() {
    const filtered = getFiltered();
    const totalPages = Math.ceil(filtered.length / perPage);
    const pageData = filtered.slice((page - 1) * perPage, page * perPage);
    const settings = Storage.get('settings') || {};
    const today = new Date().toISOString().slice(0, 10);
    const soon = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    const tbody = document.getElementById('stockTableBody');
    if (!tbody) return;

    if (pageData.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-state-icon">📦</div><div class="empty-state-title">No items found</div><div class="empty-state-desc">Try adjusting your search or filters.</div></div></td></tr>`;
    } else {
      tbody.innerHTML = pageData.map(item => {
        const expiryClass = item.expiryDate && item.expiryDate <= today ? 'badge-red' : item.expiryDate && item.expiryDate <= soon ? 'badge-gold' : '';
        return `
          <tr onclick="StockModule.openEdit('${item.id}')">
            <td><strong>${UI.escapeHtml(item.name)}</strong></td>
            <td><span class="badge badge-gray">${UI.escapeHtml(item.category)}</span></td>
            <td><strong>${item.quantity}</strong> <span class="text-muted text-xs">${item.unit}</span></td>
            <td class="muted">${item.minThreshold} ${item.unit}</td>
            <td>${UI.formatCurrency(item.costPerUnit, settings)}</td>
            <td class="muted truncate" style="max-width:140px">${UI.escapeHtml(item.supplier || '—')}</td>
            <td><span class="badge ${expiryClass}">${item.expiryDate || '—'}</span></td>
            <td><span class="badge ${UI.getStatusBadgeClass(item.status)}">${UI.getStatusLabel(item.status)}</span></td>
            <td onclick="event.stopPropagation()">
              <div class="flex gap-1 items-center">
                <button class="btn btn-sm btn-secondary" style="padding:4px 8px;font-size:0.75rem" onclick="StockModule.openRestock('${item.id}')">+ Restock</button>
                <button class="btn btn-sm btn-ghost" style="padding:4px 8px;font-size:0.75rem" onclick="StockModule.openEdit('${item.id}')">✏️ Edit</button>
                <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:4px 8px;font-size:0.75rem" onclick="StockModule.deleteItem('${item.id}')">🗑️ Remove</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    // Pagination
    const pag = document.getElementById('stockPagination');
    if (pag) {
      pag.innerHTML = `
        <span>${filtered.length} items · page ${page} of ${totalPages || 1}</span>
        <div class="pagination-btns">
          <button class="pagination-btn" onclick="StockModule.goPage(${page - 1})" ${page <= 1 ? 'disabled' : ''}>‹</button>
          ${Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = i + 1;
            return `<button class="pagination-btn ${p === page ? 'active' : ''}" onclick="StockModule.goPage(${p})">${p}</button>`;
          }).join('')}
          <button class="pagination-btn" onclick="StockModule.goPage(${page + 1})" ${page >= totalPages ? 'disabled' : ''}>›</button>
        </div>
      `;
    }
  }

  function sort(key) {
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = 1; }
    renderTable();
  }

  function goPage(p) {
    const filtered = getFiltered();
    const totalPages = Math.ceil(filtered.length / perPage);
    if (p < 1 || p > totalPages) return;
    page = p;
    renderTable();
  }

  function openAddModal() {
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.stock && settings.categories.stock.length > 0) ? settings.categories.stock : DEFAULT_STOCK_CATS;
    UI.createModal('stockAddModal', '➕ Add Stock Item',
      `<div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Item Name *</label>
          <input id="sName" class="form-control" placeholder="e.g. Fresh Salmon">
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select id="sCat" class="form-control">
            ${cats.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row-3 mb-3">
        <div class="form-group">
          <label class="form-label">Quantity *</label>
          <input id="sQty" class="form-control" type="number" min="0" step="0.01" value="0">
        </div>
        <div class="form-group">
          <label class="form-label">Unit</label>
          <input id="sUnit" class="form-control" value="kg" placeholder="kg, pcs, L...">
        </div>
        <div class="form-group">
          <label class="form-label">Min Threshold</label>
          <input id="sMin" class="form-control" type="number" min="0" step="0.01" value="1">
        </div>
      </div>
      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Cost per Unit (${settings.business?.currency || '$'})</label>
          <input id="sCost" class="form-control" type="number" min="0" step="0.01" value="0">
        </div>
        <div class="form-group">
          <label class="form-label">Expiry Date</label>
          <input id="sExpiry" class="form-control" type="date">
        </div>
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Supplier</label>
        <input id="sSupplier" class="form-control" placeholder="Supplier name">
      </div>
      <div class="form-group">
        <label class="form-label">Notes</label>
        <textarea id="sNotes" class="form-control" rows="2"></textarea>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('stockAddModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="StockModule.saveNew()">💾 Add Item</button>`
    );
  }

  async function saveNew() {
    const name = document.getElementById('sName').value.trim();
    if (!name) { UI.toast('Item name is required', 'error'); return; }
    const data = getData();
    const item = {
      id: UI.genId('STK'),
      name,
      category: document.getElementById('sCat').value,
      quantity: parseFloat(document.getElementById('sQty').value) || 0,
      unit: document.getElementById('sUnit').value || 'pcs',
      minThreshold: parseFloat(document.getElementById('sMin').value) || 0,
      costPerUnit: parseFloat(document.getElementById('sCost').value) || 0,
      expiryDate: document.getElementById('sExpiry').value || null,
      supplier: document.getElementById('sSupplier').value.trim(),
      notes: document.getElementById('sNotes').value.trim(),
      status: 'IN_STOCK'
    };
    item.status = computeStatus(item);
    data.push(item);
    await saveData(data);
    UI.closeModal('stockAddModal');
    UI.toast(`✅ "${item.name}" added to stock`, 'success');
    render();
  }

  function openEdit(id) {
    const data = getData();
    const item = data.find(i => i.id === id);
    if (!item) return;
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.stock && settings.categories.stock.length > 0) ? settings.categories.stock : DEFAULT_STOCK_CATS;

    UI.createModal('stockEditModal', `✏️ Edit: ${UI.escapeHtml(item.name)}`,
      `<div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Item Name</label>
          <input id="eeName" class="form-control" value="${UI.escapeHtml(item.name)}">
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select id="eeCat" class="form-control">
            ${cats.map(c => `<option value="${c}" ${c === item.category ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row-3 mb-3">
        <div class="form-group">
          <label class="form-label">Quantity</label>
          <input id="eeQty" class="form-control" type="number" min="0" step="0.01" value="${item.quantity}">
        </div>
        <div class="form-group">
          <label class="form-label">Unit</label>
          <input id="eeUnit" class="form-control" value="${UI.escapeHtml(item.unit)}">
        </div>
        <div class="form-group">
          <label class="form-label">Min Threshold</label>
          <input id="eeMin" class="form-control" type="number" min="0" step="0.01" value="${item.minThreshold}">
        </div>
      </div>
      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Cost per Unit</label>
          <input id="eeCost" class="form-control" type="number" min="0" step="0.01" value="${item.costPerUnit}">
        </div>
        <div class="form-group">
          <label class="form-label">Expiry Date</label>
          <input id="eeExpiry" class="form-control" type="date" value="${item.expiryDate || ''}">
        </div>
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Supplier</label>
        <input id="eeSupplier" class="form-control" value="${UI.escapeHtml(item.supplier || '')}">
      </div>
      <div class="form-group">
        <label class="form-label">Notes</label>
        <textarea id="eeNotes" class="form-control" rows="2">${UI.escapeHtml(item.notes || '')}</textarea>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('stockEditModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="StockModule.saveEdit('${id}')">💾 Save Changes</button>`
    );
  }

  async function saveEdit(id) {
    const data = getData();
    const idx = data.findIndex(i => i.id === id);
    if (idx < 0) return;
    const item = {
      ...data[idx],
      name: document.getElementById('eeName').value.trim() || data[idx].name,
      category: document.getElementById('eeCat').value,
      quantity: parseFloat(document.getElementById('eeQty').value) || 0,
      unit: document.getElementById('eeUnit').value,
      minThreshold: parseFloat(document.getElementById('eeMin').value) || 0,
      costPerUnit: parseFloat(document.getElementById('eeCost').value) || 0,
      expiryDate: document.getElementById('eeExpiry').value || null,
      supplier: document.getElementById('eeSupplier').value.trim(),
      notes: document.getElementById('eeNotes').value.trim(),
    };
    item.status = computeStatus(item);
    data[idx] = item;
    await saveData(data);
    UI.closeModal('stockEditModal');
    UI.toast(`✅ "${item.name}" updated`, 'success');
    render();
  }

  function openRestock(id) {
    const item = getData().find(i => i.id === id);
    if (!item) return;
    UI.createModal('restockModal', `🛒 Restock: ${UI.escapeHtml(item.name)}`,
      `<p class="text-muted text-sm mb-3">Current stock: <strong>${item.quantity} ${item.unit}</strong></p>
       <div class="form-group mb-3">
         <label class="form-label">Amount to Add (${item.unit})</label>
         <input id="restockAmt" class="form-control" type="number" min="0" step="0.01" value="${item.minThreshold * 2}" autofocus>
       </div>
       <div class="form-group">
         <label class="form-label">Note / Invoice Reference</label>
         <input id="restockNote" class="form-control" placeholder="e.g. Invoice #INV-2026-08">
       </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('restockModal')">Cancel</button>
       <button class="btn btn-success btn-sm" onclick="StockModule.applyRestock('${id}')">✅ Confirm Restock</button>`,
      'modal-sm'
    );
  }

  async function applyRestock(id) {
    const amt = parseFloat(document.getElementById('restockAmt').value) || 0;
    if (amt <= 0) { UI.toast('Enter a valid amount', 'error'); return; }
    const data = getData();
    const idx = data.findIndex(i => i.id === id);
    if (idx < 0) return;
    data[idx].quantity += amt;
    data[idx].status = computeStatus(data[idx]);
    await saveData(data);
    UI.closeModal('restockModal');
    UI.toast(`📦 Restocked +${amt} ${data[idx].unit} of "${data[idx].name}"`, 'success');
    render();
  }

  function deleteItem(id) {
    const item = getData().find(i => i.id === id);
    UI.confirm(`Delete "${item?.name}"? This cannot be undone.`, 'Delete Item?', async () => {
      const data = getData().filter(i => i.id !== id);
      await saveData(data);
      UI.toast('🗑️ Item deleted', 'info');
      render();
    });
  }

  async function takeSnapshot() {
    const data = getData();
    const snap = {
      id: UI.genId('SNAP'),
      timestamp: UI.now(),
      date: UI.today(),
      items: data.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, unit: i.unit, status: computeStatus(i) }))
    };
    UI.toast(`📋 Inventory snapshot taken (${snap.items.length} items)`, 'success');
  }

  // Public: deduct stock for an order delivery (called by orders module)
  async function deductForOrder(orderId) {
    const orders = Storage.get('orders') || [];
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const recipes = Storage.get('recipes') || [];
    const stockData = getData();

    for (const orderItem of order.items) {
      const recipe = recipes.find(r => r.menuItemId === orderItem.menuId);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        const sIdx = stockData.findIndex(s => s.id === ing.stockId);
        if (sIdx < 0) continue;
        const deduct = ing.quantity * orderItem.quantity;
        stockData[sIdx].quantity = Math.max(0, stockData[sIdx].quantity - deduct);
        stockData[sIdx].status = computeStatus(stockData[sIdx]);
      }
    }
    await saveData(stockData);
  }

  // Public: check if enough stock for an order
  function checkStockForOrder(orderItems) {
    const recipes = Storage.get('recipes') || [];
    const stockData = getData().map(i => ({ ...i }));
    const warnings = [];

    for (const orderItem of orderItems) {
      const recipe = recipes.find(r => r.menuItemId === orderItem.menuId);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        const sItem = stockData.find(s => s.id === ing.stockId);
        if (!sItem) continue;
        const needed = ing.quantity * orderItem.quantity;
        if (sItem.quantity < needed) {
          warnings.push(`Insufficient <strong>${ing.name}</strong>: need ${needed.toFixed(2)} ${ing.unit}, have ${sItem.quantity.toFixed(2)}`);
        }
      }
    }
    return warnings;
  }

  return { render, setViewMode, sort, goPage, openAddModal, saveNew, openEdit, saveEdit, openRestock, applyRestock, deleteItem, takeSnapshot, deductForOrder, checkStockForOrder, computeStatus };
})();
