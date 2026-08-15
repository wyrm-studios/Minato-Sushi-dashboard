/**
 * MINATO SUSHI — orders.js
 * Orders management: pipeline, new order form, receipts
 */

const OrdersModule = (() => {
  let currentFilter = 'ALL';
  let currentSearch = '';
  let page = 1;
  const perPage = 10;

  function getData() { return Storage.get('orders') || []; }
  async function saveData(d) { await Storage.set('orders', d); }

  const STATUS_PIPELINE = ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

  function getFiltered() {
    let data = getData();
    if (currentFilter === 'TODAY') {
      const today = UI.today();
      data = data.filter(o => o.createdAt?.startsWith(today));
    } else if (currentFilter === 'IN_PROGRESS') {
      data = data.filter(o => ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(o.status));
    } else if (currentFilter !== 'ALL') {
      data = data.filter(o => o.status === currentFilter);
    }
    if (currentSearch) {
      const q = currentSearch.toLowerCase();
      data = data.filter(o => (o.clientName + o.orderNumber + o.deliveryAddress).toLowerCase().includes(q));
    }
    return data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function render() {
    const container = document.getElementById('moduleContent');
    const data = getData();
    const today = UI.today();
    const todayOrders = data.filter(o => o.createdAt?.startsWith(today));
    const inProgress = data.filter(o => ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(o.status));

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">📜 Orders</div>
          <div class="page-subtitle">${todayOrders.length} today · ${inProgress.length} in progress</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" onclick="OrdersModule.renderSlips()">🖨️ Print Slips</button>
          <button class="btn btn-primary btn-sm" onclick="OrdersModule.openNewOrder()">+ New Order</button>
        </div>
      </div>

      <div class="flex gap-2 mb-4" style="flex-wrap:wrap">
        ${[['ALL','All'],['TODAY','Today'],['IN_PROGRESS','In Progress'],['PENDING','Pending'],['PREPARING','Preparing'],['OUT_FOR_DELIVERY','Out for Delivery'],['DELIVERED','Delivered'],['CANCELLED','Cancelled']].map(([v, l]) => `
          <button class="btn btn-sm ${currentFilter === v ? 'btn-primary' : 'btn-secondary'}" onclick="OrdersModule.setFilter('${v}')">${l}</button>
        `).join('')}
      </div>

      <div class="table-wrapper">
        <div class="table-controls">
          <div class="table-search">
            <span class="table-search-icon">🔍</span>
            <input type="text" placeholder="Search orders..." id="orderSearch" value="${UI.escapeHtml(currentSearch)}">
          </div>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Date & Time</th>
              <th>Client</th>
              <th>Address / Zone</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="ordersTableBody"></tbody>
        </table>
        <div id="ordersPagination" class="pagination"></div>
      </div>
    `;

    renderTable();
    document.getElementById('orderSearch').addEventListener('input', UI.debounce(e => {
      currentSearch = e.target.value; page = 1; renderTable();
    }));
  }

  function renderTable() {
    const filtered = getFiltered();
    const totalPages = Math.ceil(filtered.length / perPage);
    const pageData = filtered.slice((page - 1) * perPage, page * perPage);
    const settings = Storage.get('settings') || {};
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    if (pageData.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-state-icon">📜</div><div class="empty-state-title">No orders found</div><div class="empty-state-desc">Create your first order with the button above.</div></div></td></tr>`;
    } else {
      tbody.innerHTML = pageData.map(o => `
        <tr onclick="OrdersModule.openDetail('${o.id}')">
          <td><strong>${UI.escapeHtml(o.orderNumber)}</strong></td>
          <td class="muted"><span>${UI.formatDate(o.createdAt)}</span><br><span style="font-size:0.7rem">${UI.formatTime(o.createdAt)}</span></td>
          <td>
            <div class="font-semibold">${UI.escapeHtml(o.clientName)}</div>
            <div class="text-xs text-muted">${UI.escapeHtml(o.clientPhone || '')}</div>
          </td>
          <td class="muted text-xs truncate" style="max-width:140px">${UI.escapeHtml(o.deliveryAddress || '')} <br><em>${UI.escapeHtml(o.deliveryZone || '')}</em></td>
          <td class="muted text-xs">${(o.items || []).map(i => `${i.quantity}× ${i.name.split('(')[0].trim()}`).join(', ').slice(0, 60)}...</td>
          <td><strong>${UI.formatCurrency(o.total, settings)}</strong><br><span class="text-xs badge ${o.paymentStatus === 'PAID' ? 'badge-wasabi' : 'badge-salmon'}">${o.paymentStatus || 'UNPAID'}</span></td>
          <td class="text-xs muted">${(o.paymentMethod || '').replace(/_/g, ' ')}</td>
          <td><span class="badge ${UI.getStatusBadgeClass(o.status)}">${UI.getStatusLabel(o.status)}</span></td>
          <td onclick="event.stopPropagation()">
            <div class="flex gap-1 items-center">
              ${getNextStatus(o.status) ? `<button class="btn btn-sm btn-success" style="padding:4px 8px;font-size:0.75rem;font-weight:700" onclick="OrdersModule.advanceStatus('${o.id}')" title="Advance status">▶ Advance</button>` : ''}
              <button class="btn btn-sm btn-secondary" style="padding:4px 8px;font-size:0.75rem" onclick="OrdersModule.printReceipt('${o.id}')" title="Print Receipt">🖨️</button>
              <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:4px 8px;font-size:0.75rem" onclick="OrdersModule.cancelOrder('${o.id}')" title="Cancel or Remove Order">🗑️ Remove</button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    const pag = document.getElementById('ordersPagination');
    if (pag) {
      pag.innerHTML = `
        <span>${filtered.length} orders · page ${page} of ${totalPages || 1}</span>
        <div class="pagination-btns">
          <button class="pagination-btn" onclick="OrdersModule.goPage(${page - 1})" ${page <= 1 ? 'disabled' : ''}>‹</button>
          ${Array.from({ length: Math.min(5, totalPages) }, (_, i) => `<button class="pagination-btn ${i + 1 === page ? 'active' : ''}" onclick="OrdersModule.goPage(${i + 1})">${i + 1}</button>`).join('')}
          <button class="pagination-btn" onclick="OrdersModule.goPage(${page + 1})" ${page >= totalPages ? 'disabled' : ''}>›</button>
        </div>
      `;
    }
  }

  function setFilter(f) { currentFilter = f; page = 1; render(); }
  function goPage(p) {
    const total = Math.ceil(getFiltered().length / perPage);
    if (p < 1 || p > total) return;
    page = p; renderTable();
  }

  function getNextStatus(current) {
    const idx = STATUS_PIPELINE.indexOf(current);
    return idx >= 0 && idx < STATUS_PIPELINE.length - 1 ? STATUS_PIPELINE[idx + 1] : null;
  }

  async function advanceStatus(id) {
    const data = getData();
    const idx = data.findIndex(o => o.id === id);
    if (idx < 0) return;
    const next = getNextStatus(data[idx].status);
    if (!next) return;

    data[idx].status = next;
    if (next === 'DELIVERED') {
      data[idx].deliveredAt = UI.now();
      data[idx].folderId = 'orders-delivered';
      // If paid on delivery, optionally record payment
      if (data[idx].paymentMethod === 'CASH_ON_DELIVERY') {
        data[idx].paymentStatus = 'PAID';
      }
      UI.toast(`✅ Order ${data[idx].orderNumber} → DELIVERED`, 'success');
    } else {
      UI.toast(`📋 Order ${data[idx].orderNumber} → ${UI.getStatusLabel(next)}`, 'info');
    }

    await saveData(data);
    if (typeof renderTable === 'function') renderTable();
    if (typeof App !== 'undefined' && App.renderHome) {
      const activeMod = document.querySelector('.sidebar-item.active')?.dataset?.module;
      if (activeMod === 'home') App.renderHome();
    }
    UI.buildNotifications();
  }

  async function updateClientOnDelivery(order) {
    if (!order.clientId) return;
    const clients = Storage.get('clients') || [];
    const idx = clients.findIndex(c => c.id === order.clientId);
    if (idx < 0) return;
    clients[idx].totalSpent = (clients[idx].totalSpent || 0) + (order.total || 0);
    clients[idx].ordersCount = (clients[idx].ordersCount || 0) + 1;
    clients[idx].lastOrderDate = UI.today();
    await Storage.set('clients', clients);
  }

  async function cancelOrder(id) {
    UI.confirm('Cancel this order? This cannot be undone.', 'Cancel Order?', async () => {
      const data = getData();
      const idx = data.findIndex(o => o.id === id);
      if (idx < 0) return;
      data[idx].status = 'CANCELLED';
      data[idx].folderId = 'orders-cancelled';
      await saveData(data);
      UI.toast('Order cancelled', 'warning');
      renderTable();
    });
  }

  function openNewOrder() {
    const clients = Storage.get('clients') || [];
    const menu = Storage.get('menu') || [];
    const settings = Storage.get('settings') || {};
    const zones = (settings.deliveryZones && settings.deliveryZones.length > 0) ? settings.deliveryZones : (DEFAULT_DATA.settings.deliveryZones || []);

    UI.createModal('newOrderModal', '📝 New Order',
      `<div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Client</label>
          <select id="noClient" class="form-control" onchange="OrdersModule.fillClientData()">
            <option value="">— Walk-in / New Client —</option>
            ${clients.map(c => `<option value="${c.id}">${UI.escapeHtml(c.name)} — ${c.phone}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Delivery Zone</label>
          <select id="noZone" class="form-control" onchange="OrdersModule.updateDeliveryFee()">
            ${zones.map(z => `<option value="${z.id}" data-fee="${z.fee}">${z.name} (${UI.formatCurrency(z.fee, settings)})</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Client Name</label>
          <input id="noClientName" class="form-control" placeholder="Full name">
        </div>
        <div class="form-group">
          <label class="form-label">Phone</label>
          <input id="noPhone" class="form-control" placeholder="+1 (555) ...">
        </div>
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Delivery Address</label>
        <input id="noAddress" class="form-control" placeholder="Full delivery address">
      </div>

      <!-- 1-Tap Quick Sushi Menu Grid -->
      <div class="mb-3">
        <div class="flex justify-between items-center mb-2">
          <label class="form-label mb-0">🍣 1-Tap Quick Sushi Menu (Tap to Add)</label>
          <span class="text-xs text-muted">Instant 1-Click Selection</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(180px, 1fr));gap:8px;max-height:170px;overflow-y:auto;padding:6px;background:var(--bg-card-subtle);border-radius:var(--radius-md);border:1px solid var(--border-light)">
          ${menu.filter(m => m.isAvailable).map(m => `
            <div onclick="OrdersModule.quickAddMenu('${m.id}')" style="cursor:pointer;padding:8px 10px;background:var(--bg-card);border:1.5px solid var(--border-light);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:space-between;gap:8px;transition:all 0.15s;user-select:none"
                 onmouseenter="this.style.borderColor='var(--color-salmon)';this.style.background='var(--color-salmon-subtle)'"
                 onmouseleave="this.style.borderColor='var(--border-light)';this.style.background='var(--bg-card)'">
              <div style="min-width:0">
                <div style="font-size:0.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.emoji || '🍣'} ${UI.escapeHtml(m.name)}</div>
                <div style="font-size:0.75rem;color:var(--color-salmon);font-weight:800;margin-top:2px">${UI.formatCurrency(m.price, settings)}</div>
              </div>
              <span style="background:var(--color-salmon);color:white;border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:0.85rem;font-weight:900;flex-shrink:0">+</span>
            </div>
          `).join('')}
        </div>
      </div>

      <label class="form-label mb-2">Selected Items in this Order:</label>
      <div id="noItemsList"></div>

      <div style="background:var(--bg-card-subtle);border-radius:var(--radius-md);padding:14px;margin-bottom:14px">
        <div class="flex justify-between mb-2 text-sm"><span class="text-muted">Subtotal</span><strong id="noSubtotal">${UI.formatCurrency(0, settings)}</strong></div>
        <div class="flex justify-between mb-2 text-sm">
          <span class="text-muted">Delivery Fee</span>
          <input id="noDeliveryFee" type="number" step="0.5" min="0" value="${settings.business?.defaultDeliveryFee || 3.5}" style="width:80px;text-align:right" class="form-control" oninput="OrdersModule.recalcTotal()">
        </div>
        <div class="flex justify-between mb-2 text-sm">
          <span class="text-muted">Discount</span>
          <input id="noDiscount" type="number" step="0.5" min="0" value="0" style="width:80px;text-align:right" class="form-control" oninput="OrdersModule.recalcTotal()">
        </div>
        <div class="flex justify-between" style="font-size:1.1rem;font-weight:900;border-top:1px solid var(--border-light);padding-top:10px;margin-top:6px">
          <span>TOTAL</span><span id="noTotal" style="color:var(--color-salmon)">${UI.formatCurrency(0, settings)}</span>
        </div>
      </div>

      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Payment Method</label>
          <select id="noPayment" class="form-control">
            <option value="CASH_ON_DELIVERY">💵 Cash on Delivery</option>
            <option value="CARD_ONLINE">💳 Card (Online/POS)</option>
            <option value="BANK_TRANSFER">🏦 Bank Transfer</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Payment Status</label>
          <select id="noPayStatus" class="form-control">
            <option value="UNPAID">Unpaid</option>
            <option value="PAID">Paid</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Notes for this order</label>
        <textarea id="noNotes" class="form-control" rows="2" placeholder="Extra ginger, call before arrival..."></textarea>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('newOrderModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="OrdersModule.saveNewOrder()">📜 Create Order</button>`,
      'modal-lg'
    );

    window._noItems = [];
    renderOrderItems();
    updateDeliveryFee();
  }

  function quickAddMenu(menuId) {
    const menu = Storage.get('menu') || [];
    const menuItem = menu.find(m => m.id === menuId);
    if (!menuItem) return;
    window._noItems = window._noItems || [];
    const existing = window._noItems.find(i => i.menuId === menuId);
    if (existing) {
      existing.quantity++;
    } else {
      window._noItems.push({ menuId, name: menuItem.name, unitPrice: menuItem.price, quantity: 1 });
    }
    renderOrderItems();
    UI.toast(`+1 ${menuItem.name}`, 'info', 1200);
  }

  function addOrderItem() {
    const sel = document.getElementById('noMenuPick');
    if (!sel) return;
    const menuId = sel.value;
    if (!menuId) { UI.toast('Select a menu item first', 'warning'); return; }
    quickAddMenu(menuId);
    sel.value = '';
  }

  function renderOrderItems() {
    const settings = Storage.get('settings') || {};
    const container = document.getElementById('noItemsList');
    if (!container) return;
    if (!window._noItems || window._noItems.length === 0) {
      container.innerHTML = `<div class="text-muted text-sm mb-3" style="padding:10px;border:1.5px dashed var(--border-light);border-radius:var(--radius-sm);text-align:center">No items added yet</div>`;
    } else {
      container.innerHTML = window._noItems.map((item, idx) => `
        <div class="flex items-center gap-2 mb-2" style="background:var(--bg-card-subtle);padding:8px 12px;border-radius:var(--radius-sm)">
          <div style="flex:1;font-size:0.82rem;font-weight:600">${UI.escapeHtml(item.name)}</div>
          <div class="flex items-center gap-1">
            <button class="btn btn-icon btn-sm btn-ghost" onclick="OrdersModule.changeQty(${idx},-1)">−</button>
            <span style="min-width:28px;text-align:center;font-weight:700">${item.quantity}</span>
            <button class="btn btn-icon btn-sm btn-ghost" onclick="OrdersModule.changeQty(${idx},1)">+</button>
          </div>
          <div style="min-width:70px;text-align:right;font-weight:700">${UI.formatCurrency(item.unitPrice * item.quantity, settings)}</div>
          <button class="btn btn-icon btn-sm btn-ghost" style="color:#dc2626" onclick="OrdersModule.removeItem(${idx})">✕</button>
        </div>
      `).join('');
    }
    recalcTotal();
  }

  function changeQty(idx, delta) {
    if (!window._noItems) return;
    window._noItems[idx].quantity = Math.max(1, window._noItems[idx].quantity + delta);
    renderOrderItems();
  }

  function removeItem(idx) {
    if (!window._noItems) return;
    window._noItems.splice(idx, 1);
    renderOrderItems();
  }

  function recalcTotal() {
    const settings = Storage.get('settings') || {};
    const items = window._noItems || [];
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const delivery = parseFloat(document.getElementById('noDeliveryFee')?.value) || 0;
    const discount = parseFloat(document.getElementById('noDiscount')?.value) || 0;
    const total = subtotal + delivery - discount;
    const stEl = document.getElementById('noSubtotal');
    const tEl = document.getElementById('noTotal');
    if (stEl) stEl.textContent = UI.formatCurrency(subtotal, settings);
    if (tEl) tEl.textContent = UI.formatCurrency(Math.max(0, total), settings);
  }

  function fillClientData() {
    const sel = document.getElementById('noClient');
    if (!sel.value) return;
    const clients = Storage.get('clients') || [];
    const client = clients.find(c => c.id === sel.value);
    if (!client) return;
    document.getElementById('noClientName').value = client.name;
    document.getElementById('noPhone').value = client.phone;
    document.getElementById('noAddress').value = client.address;
  }

  function updateDeliveryFee() {
    const sel = document.getElementById('noZone');
    if (!sel) return;
    const opt = sel.options[sel.selectedIndex];
    const fee = parseFloat(opt?.dataset?.fee) || 0;
    const feeInput = document.getElementById('noDeliveryFee');
    if (feeInput) { feeInput.value = fee; recalcTotal(); }
  }

  async function saveNewOrder() {
    const clientName = document.getElementById('noClientName').value.trim();
    const items = window._noItems || [];
    if (!clientName) { UI.toast('Client name is required', 'error'); return; }
    if (items.length === 0) { UI.toast('Add at least one item', 'error'); return; }

    // Check stock
    const warnings = StockModule.checkStockForOrder(items);
    if (warnings.length > 0) {
      UI.confirm(`⚠️ Stock warnings:<br>${warnings.join('<br>')}.<br><br>Continue anyway?`, 'Stock Warning', doSave, false);
    } else { await doSave(); }

    async function doSave() {
      const data = getData();
      const nextNum = data.length + 100 + 1;
      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const delivery = parseFloat(document.getElementById('noDeliveryFee').value) || 0;
      const discount = parseFloat(document.getElementById('noDiscount').value) || 0;
      const total = Math.max(0, subtotal + delivery - discount);
      const clientSel = document.getElementById('noClient');
      const clientId = clientSel.value || null;
      const zoneEl = document.getElementById('noZone');

      const order = {
        id: UI.genId('ORD'),
        orderNumber: `#${nextNum}`,
        createdAt: UI.now(),
        clientId,
        clientName: document.getElementById('noClientName').value.trim(),
        clientPhone: document.getElementById('noPhone').value.trim(),
        deliveryAddress: document.getElementById('noAddress').value.trim(),
        deliveryZone: zoneEl.options[zoneEl.selectedIndex]?.text || '',
        status: 'PENDING',
        paymentMethod: document.getElementById('noPayment').value,
        paymentStatus: document.getElementById('noPayStatus').value,
        items: items.map(i => ({ ...i, totalPrice: i.unitPrice * i.quantity })),
        subtotal, deliveryFee: delivery, discount, total,
        notes: document.getElementById('noNotes').value.trim(),
        folderId: 'orders-today'
      };

      data.push(order);
      await saveData(data);
      UI.closeModal('newOrderModal');
      UI.toast(`✅ Order ${order.orderNumber} created!`, 'success');
      render();
      UI.buildNotifications();
    }
  }

  function openDetail(id) {
    const order = getData().find(o => o.id === id);
    if (!order) return;
    const settings = Storage.get('settings') || {};

    const pipelineHTML = STATUS_PIPELINE.map((s, i) => {
      const idx = STATUS_PIPELINE.indexOf(order.status);
      const cls = i < idx ? 'done' : i === idx ? 'current' : '';
      return `<div class="pipeline-step ${cls}">
        <div class="pipeline-dot">${i < idx ? '✓' : ''}</div>
        <div class="pipeline-label">${UI.getStatusLabel(s)}</div>
      </div>`;
    }).join('');

    UI.createModal('orderDetailModal', `📜 Order ${UI.escapeHtml(order.orderNumber)}`,
      `<div class="doc-card" style="border-radius:var(--radius-md)">
        <div class="doc-card-top-bar"></div>
        <div class="doc-card-header">
          <div>
            <div class="doc-card-id">${UI.escapeHtml(order.orderNumber)}</div>
            <div class="doc-card-type">${UI.formatDate(order.createdAt)} at ${UI.formatTime(order.createdAt)}</div>
          </div>
          <div class="doc-card-stamps">
            <span class="stamp-badge stamp-${order.status === 'DELIVERED' ? 'delivered' : order.status === 'CANCELLED' ? 'out' : order.status === 'PREPARING' ? 'preparing' : 'fresh'}">
              ${UI.getStatusLabel(order.status)}
            </span>
            <span class="stamp-badge ${order.paymentStatus === 'PAID' ? 'stamp-paid' : 'stamp-preparing'}">${order.paymentStatus}</span>
          </div>
        </div>
      </div>

      <div class="order-pipeline">${pipelineHTML}</div>

      <div class="grid-2 mb-4">
        <div><div class="form-label mb-1">👤 Client</div><div class="font-semibold">${UI.escapeHtml(order.clientName)}</div><div class="text-muted text-xs">${UI.escapeHtml(order.clientPhone || '')}</div></div>
        <div><div class="form-label mb-1">📍 Address</div><div class="text-sm">${UI.escapeHtml(order.deliveryAddress || '—')}</div><div class="text-muted text-xs">${UI.escapeHtml(order.deliveryZone || '')}</div></div>
      </div>

      <table class="data-table mb-3" style="border:1px solid var(--border-light);border-radius:var(--radius-sm)">
        <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Unit Price</th><th style="text-align:right">Total</th></tr></thead>
        <tbody>${(order.items || []).map(i => `
          <tr><td>${UI.escapeHtml(i.name)}</td><td style="text-align:center">${i.quantity}</td>
          <td style="text-align:right">${UI.formatCurrency(i.unitPrice, settings)}</td>
          <td style="text-align:right;font-weight:700">${UI.formatCurrency(i.totalPrice, settings)}</td></tr>
        `).join('')}</tbody>
      </table>

      <div style="text-align:right;background:var(--bg-card-subtle);padding:14px;border-radius:var(--radius-sm);margin-bottom:14px">
        <div class="text-sm text-muted">Subtotal: ${UI.formatCurrency(order.subtotal, settings)}</div>
        <div class="text-sm text-muted">Delivery: ${UI.formatCurrency(order.deliveryFee, settings)}</div>
        ${order.discount > 0 ? `<div class="text-sm text-muted">Discount: −${UI.formatCurrency(order.discount, settings)}</div>` : ''}
        <div style="font-size:1.2rem;font-weight:900;margin-top:8px;color:var(--color-salmon)">TOTAL: ${UI.formatCurrency(order.total, settings)}</div>
      </div>

      ${order.notes ? `<div class="alert-item alert-info"><div class="alert-item-icon">📝</div><div class="alert-item-text">${UI.escapeHtml(order.notes)}</div></div>` : ''}`,

      `<button class="btn btn-secondary btn-sm" onclick="OrdersModule.printReceipt('${order.id}')">🖨️ Print</button>
       <button class="btn btn-secondary btn-sm" onclick="UI.closeModal('orderDetailModal')">Close</button>
       ${getNextStatus(order.status) ? `<button class="btn btn-success btn-sm" onclick="UI.closeModal('orderDetailModal');OrdersModule.advanceStatus('${order.id}')">▶ Advance to ${UI.getStatusLabel(getNextStatus(order.status))}</button>` : ''}`,
      'modal-lg'
    );
  }

  function printReceipt(id) {
    const order = getData().find(o => o.id === id);
    if (!order) return;
    const settings = Storage.get('settings') || {};
    const win = window.open('', '_blank', 'width=500,height=700');
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt ${order.orderNumber}</title>
    <style>
      body{font-family:'Courier New',monospace;font-size:13px;max-width:320px;margin:0 auto;padding:20px}
      .center{text-align:center}.bold{font-weight:bold}.big{font-size:18px}.divider{border-top:1px dashed #666;margin:8px 0}
      .row{display:flex;justify-content:space-between}
      .stamp{display:inline-block;border:3px solid #e84855;padding:4px 14px;border-radius:4px;font-size:16px;font-weight:bold;letter-spacing:2px;color:#e84855;transform:rotate(-5deg)}
    </style></head><body>
    <div class="center bold big">🍣 ${UI.escapeHtml(settings.business?.name || 'MINATO SUSHI')}</div>
    <div class="center" style="font-size:10px;color:#666">${UI.escapeHtml(settings.business?.tagline || '')}</div>
    <div class="divider"></div>
    <div class="row"><span><b>${UI.escapeHtml(order.orderNumber)}</b></span><span>${UI.formatDate(order.createdAt)}</span></div>
    <div style="font-size:11px;color:#666">${UI.formatTime(order.createdAt)}</div>
    <div class="divider"></div>
    <div style="margin-bottom:4px"><b>CLIENT:</b> ${UI.escapeHtml(order.clientName)}</div>
    <div style="font-size:11px">${UI.escapeHtml(order.deliveryAddress || '')}</div>
    <div class="divider"></div>
    ${(order.items || []).map(i => `<div class="row"><span>${i.quantity}× ${UI.escapeHtml(i.name.split('(')[0].trim())}</span><span>${UI.formatCurrency(i.totalPrice, settings)}</span></div>`).join('')}
    <div class="divider"></div>
    <div class="row"><span>Subtotal</span><span>${UI.formatCurrency(order.subtotal, settings)}</span></div>
    <div class="row"><span>Delivery</span><span>${UI.formatCurrency(order.deliveryFee, settings)}</span></div>
    ${order.discount > 0 ? `<div class="row"><span>Discount</span><span>-${UI.formatCurrency(order.discount, settings)}</span></div>` : ''}
    <div class="divider"></div>
    <div class="row bold big"><span>TOTAL</span><span>${UI.formatCurrency(order.total, settings)}</span></div>
    <div style="margin-top:4px;font-size:11px">Payment: ${order.paymentMethod?.replace(/_/g, ' ')}</div>
    <div class="divider"></div>
    <div class="center" style="margin-top:12px"><span class="stamp">${order.paymentStatus}</span></div>
    ${order.notes ? `<div style="margin-top:12px;font-size:11px;color:#666">Note: ${UI.escapeHtml(order.notes)}</div>` : ''}
    <div class="divider"></div>
    <div class="center" style="font-size:10px;color:#888">Thank you! 🥢 Enjoy your sushi!</div>
    <script>window.onload=()=>{window.print();}<\/script>
    </body></html>`);
    win.document.close();
  }

  function renderSlips() {
    const data = getData().filter(o => o.status !== 'CANCELLED');
    UI.toast(`🖨️ Opening ${data.length} order slips for printing...`, 'info');
  }

  return { render, setFilter, goPage, openNewOrder, addOrderItem, changeQty, removeItem, recalcTotal, fillClientData, updateDeliveryFee, saveNewOrder, openDetail, advanceStatus, cancelOrder, printReceipt, renderSlips };
})();
