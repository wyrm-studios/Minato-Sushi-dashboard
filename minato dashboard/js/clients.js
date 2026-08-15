/**
 * MINATO SUSHI — clients.js
 * Client CRM module
 */

const ClientsModule = (() => {
  let currentSearch = '';
  let currentTag = 'ALL';

  function getData() { return Storage.get('clients') || []; }
  async function saveData(d) { await Storage.set('clients', d); }

  function render() {
    const container = document.getElementById('moduleContent');
    const data = getData();
    const settings = Storage.get('settings') || {};

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">👥 Clients</div>
          <div class="page-subtitle">${data.length} clients · ${data.filter(c => c.tags?.includes('VIP')).length} VIP</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" onclick="ClientsModule.openAddModal()">+ New Client</button>
        </div>
      </div>

      <div class="flex gap-2 mb-4">
        ${[['ALL','All'], ['VIP','⭐ VIP'], ['Regular','Regular'], ['New','🌱 New']].map(([v, l]) => `
          <button class="btn btn-sm ${currentTag === v ? 'btn-primary' : 'btn-secondary'}" onclick="ClientsModule.setTag('${v}')">${l}</button>
        `).join('')}
        <div class="table-search" style="margin-left:auto;max-width:240px">
          <span class="table-search-icon">🔍</span>
          <input type="text" placeholder="Search clients..." id="clientSearch" value="${UI.escapeHtml(currentSearch)}" style="width:100%">
        </div>
      </div>

      <div id="clientsGrid" class="grid-3"></div>
    `;

    renderGrid();
    document.getElementById('clientSearch').addEventListener('input', UI.debounce(e => {
      currentSearch = e.target.value; renderGrid();
    }));
  }

  function renderGrid() {
    const settings = Storage.get('settings') || {};
    let data = getData();
    if (currentTag !== 'ALL') data = data.filter(c => c.tags?.includes(currentTag));
    if (currentSearch) {
      const q = currentSearch.toLowerCase();
      data = data.filter(c => (c.name + c.phone + c.address).toLowerCase().includes(q));
    }
    data.sort((a, b) => b.totalSpent - a.totalSpent);

    const grid = document.getElementById('clientsGrid');
    if (!grid) return;

    if (data.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">👥</div><div class="empty-state-title">No clients found</div></div>`;
      return;
    }

    grid.innerHTML = data.map(c => `
      <div class="card" style="cursor:pointer;transition:transform 0.2s,box-shadow 0.2s" onclick="ClientsModule.openDetail('${c.id}')"
           onmouseenter="this.style.transform='translateY(-3px)';this.style.boxShadow='var(--shadow-lg)'"
           onmouseleave="this.style.transform='';this.style.boxShadow=''">
        <div class="card-body">
          <div class="flex items-center gap-3 mb-3">
            <div class="delivery-avatar" style="width:46px;height:46px;font-size:1rem">${getInitials(c.name)}</div>
            <div style="flex:1;min-width:0">
              <div class="font-semibold truncate">${UI.escapeHtml(c.name)}</div>
              <div class="text-xs text-muted">${UI.escapeHtml(c.phone)}</div>
            </div>
            <div class="flex gap-1 flex-wrap justify-end">
              ${(c.tags || []).map(t => `<span class="badge ${t === 'VIP' ? 'badge-gold' : t === 'Regular' ? 'badge-blue' : 'badge-wasabi'}">${t}</span>`).join('')}
            </div>
          </div>
          <div class="text-xs text-muted mb-2 truncate">📍 ${UI.escapeHtml(c.address || '—')}</div>
          <div class="flex justify-between text-sm mb-1">
            <span class="text-muted">Total Spent</span>
            <strong style="color:var(--color-salmon)">${UI.formatCurrency(c.totalSpent || 0, settings)}</strong>
          </div>
          <div class="flex justify-between text-xs text-muted">
            <span>Orders: <strong>${c.ordersCount || 0}</strong></span>
            <span>Last: ${c.lastOrderDate ? UI.formatDateShort(c.lastOrderDate) : '—'}</span>
          </div>
          ${c.notes ? `<div class="mt-2 text-xs" style="background:var(--bg-card-subtle);padding:6px 10px;border-radius:var(--radius-xs);color:var(--text-muted);border-left:2px solid var(--color-gold)">📝 ${UI.escapeHtml(c.notes.slice(0, 80))}${c.notes.length > 80 ? '...' : ''}</div>` : ''}
          <div class="flex justify-between items-center mt-3 pt-2" style="border-top:1px solid var(--border-light)">
            <button class="btn btn-sm btn-ghost" style="color:var(--color-salmon);padding:3px 8px;font-size:0.75rem" onclick="event.stopPropagation();OrdersModule.openNewOrder();setTimeout(()=>document.getElementById('noClient').value='${c.id}',200)">📜 + Order</button>
            <div class="flex gap-1">
              <button class="btn btn-sm btn-secondary" style="padding:3px 8px;font-size:0.75rem" onclick="event.stopPropagation();ClientsModule.openEdit('${c.id}')">✏️ Edit</button>
              <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:3px 8px;font-size:0.75rem" onclick="event.stopPropagation();ClientsModule.deleteClient('${c.id}')">🗑️ Remove</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function setTag(t) { currentTag = t; renderGrid(); }

  function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  function openAddModal() {
    const settings = Storage.get('settings') || {};
    const zones = (settings.deliveryZones && settings.deliveryZones.length > 0) ? settings.deliveryZones : (DEFAULT_DATA.settings.deliveryZones || []);
    UI.createModal('clientAddModal', '👤 New Client',
      `<div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Full Name *</label>
          <input id="cName" class="form-control" placeholder="Full name">
        </div>
        <div class="form-group">
          <label class="form-label">Phone *</label>
          <input id="cPhone" class="form-control" placeholder="+1 (555) ...">
        </div>
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Delivery Address</label>
        <input id="cAddr" class="form-control" placeholder="Full address">
      </div>
      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Zone</label>
          <select id="cZone" class="form-control">
            ${zones.map(z => `<option value="${z.name}">${z.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Tags</label>
          <select id="cTag" class="form-control">
            <option value="New">🌱 New</option>
            <option value="Regular">Regular</option>
            <option value="VIP">⭐ VIP</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Notes & Preferences (no wasabi, call before, etc.)</label>
        <textarea id="cNotes" class="form-control" rows="3" placeholder="Special instructions, allergies, preferences..."></textarea>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('clientAddModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="ClientsModule.saveNew()">👤 Add Client</button>`,
      'modal-sm'
    );
  }

  async function saveNew() {
    const name = document.getElementById('cName').value.trim();
    const phone = document.getElementById('cPhone').value.trim();
    if (!name) { UI.toast('Name is required', 'error'); return; }
    const data = getData();
    const client = {
      id: UI.genId('CLI'),
      name, phone,
      address: document.getElementById('cAddr').value.trim(),
      zone: document.getElementById('cZone').value,
      tags: [document.getElementById('cTag').value],
      totalSpent: 0, ordersCount: 0,
      lastOrderDate: null,
      notes: document.getElementById('cNotes').value.trim()
    };
    data.push(client);
    await saveData(data);
    UI.closeModal('clientAddModal');
    UI.toast(`✅ Client "${name}" added`, 'success');
    renderGrid();
  }

  function openDetail(id) {
    const client = getData().find(c => c.id === id);
    if (!client) return;
    const settings = Storage.get('settings') || {};
    const orders = (Storage.get('orders') || []).filter(o => o.clientId === id);

    UI.createModal('clientDetailModal', `👤 ${UI.escapeHtml(client.name)}`,
      `<div class="doc-card mb-3" style="border-radius:var(--radius-md)">
        <div class="doc-card-top-bar" style="background:var(--color-gold-gradient)"></div>
        <div style="padding:18px 22px">
          <div class="flex items-center gap-3 mb-3">
            <div class="delivery-avatar" style="width:52px;height:52px;font-size:1.1rem">${getInitials(client.name)}</div>
            <div>
              <div style="font-size:1.1rem;font-weight:800">${UI.escapeHtml(client.name)}</div>
              <div class="text-muted text-sm">${UI.escapeHtml(client.phone)}</div>
              <div class="flex gap-1 mt-1">
                ${(client.tags || []).map(t => `<span class="badge ${t === 'VIP' ? 'badge-gold' : t === 'Regular' ? 'badge-blue' : 'badge-wasabi'}">${t}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="grid-2" style="gap:12px;font-size:0.82rem">
            <div><div class="form-label">📍 Address</div><div>${UI.escapeHtml(client.address || '—')}</div></div>
            <div><div class="form-label">🗺️ Zone</div><div>${UI.escapeHtml(client.zone || '—')}</div></div>
            <div><div class="form-label">💰 Total Spent</div><div style="color:var(--color-salmon);font-weight:700">${UI.formatCurrency(client.totalSpent || 0, settings)}</div></div>
            <div><div class="form-label">📦 Orders</div><div>${client.ordersCount || 0} orders · Last: ${client.lastOrderDate ? UI.formatDateShort(client.lastOrderDate) : '—'}</div></div>
          </div>
          ${client.notes ? `<div class="mt-3" style="background:var(--bg-card-subtle);padding:10px 14px;border-radius:var(--radius-sm);border-left:3px solid var(--color-gold)">
            <div class="form-label mb-1">📝 Notes & Preferences</div>
            <div class="text-sm">${UI.escapeHtml(client.notes)}</div>
          </div>` : ''}
        </div>
      </div>
      ${orders.length > 0 ? `<div class="form-label mb-2">Order History (${orders.length})</div>
      <table class="data-table" style="border:1px solid var(--border-light);border-radius:var(--radius-sm)">
        <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>${orders.slice(0, 6).map(o => `
          <tr>
            <td><strong>${UI.escapeHtml(o.orderNumber)}</strong></td>
            <td class="muted text-xs">${UI.formatDate(o.createdAt)}</td>
            <td><strong>${UI.formatCurrency(o.total, settings)}</strong></td>
            <td><span class="badge ${UI.getStatusBadgeClass(o.status)}">${UI.getStatusLabel(o.status)}</span></td>
          </tr>`).join('')}</tbody>
      </table>` : '<div class="text-muted text-sm">No orders yet for this client.</div>'}`,
      `<button class="btn btn-ghost btn-sm" style="color:#dc2626" onclick="ClientsModule.deleteClient('${id}')">🗑️ Delete</button>
       <button class="btn btn-secondary btn-sm" onclick="ClientsModule.openEdit('${id}')">✏️ Edit</button>
       <button class="btn btn-primary btn-sm" onclick="UI.closeModal('clientDetailModal')">Close</button>`,
      'modal-lg'
    );
  }

  function openEdit(id) {
    const client = getData().find(c => c.id === id);
    if (!client) return;
    const settings = Storage.get('settings') || {};
    const zones = (settings.deliveryZones && settings.deliveryZones.length > 0) ? settings.deliveryZones : (DEFAULT_DATA.settings.deliveryZones || []);
    UI.closeModal('clientDetailModal');
    UI.createModal('clientEditModal', `✏️ Edit: ${UI.escapeHtml(client.name)}`,
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Full Name</label><input id="ceeName" class="form-control" value="${UI.escapeHtml(client.name)}"></div>
        <div class="form-group"><label class="form-label">Phone</label><input id="ceePhone" class="form-control" value="${UI.escapeHtml(client.phone)}"></div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Address</label><input id="ceeAddr" class="form-control" value="${UI.escapeHtml(client.address || '')}"></div>
      <div class="form-row mb-3">
        <div class="form-group">
          <label class="form-label">Zone</label>
          <select id="ceeZone" class="form-control">
            ${zones.map(z => `<option value="${z.name}" ${z.name === client.zone ? 'selected' : ''}>${z.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Tag</label>
          <select id="ceeTag" class="form-control">
            ${['New','Regular','VIP'].map(t => `<option ${(client.tags || []).includes(t) ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Notes & Preferences</label><textarea id="ceeNotes" class="form-control" rows="3">${UI.escapeHtml(client.notes || '')}</textarea></div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('clientEditModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="ClientsModule.saveEdit('${id}')">💾 Save</button>`,
      'modal-sm'
    );
  }

  async function saveEdit(id) {
    const data = getData();
    const idx = data.findIndex(c => c.id === id);
    if (idx < 0) return;
    data[idx] = { ...data[idx],
      name: document.getElementById('ceeName').value.trim() || data[idx].name,
      phone: document.getElementById('ceePhone').value.trim(),
      address: document.getElementById('ceeAddr').value.trim(),
      zone: document.getElementById('ceeZone').value,
      tags: [document.getElementById('ceeTag').value],
      notes: document.getElementById('ceeNotes').value.trim()
    };
    await saveData(data);
    UI.closeModal('clientEditModal');
    UI.toast('✅ Client updated', 'success');
    renderGrid();
  }

  function deleteClient(id) {
    const client = getData().find(c => c.id === id);
    UI.confirm(`Delete client "${client?.name}"?`, 'Delete Client?', async () => {
      const data = getData().filter(c => c.id !== id);
      await saveData(data);
      UI.closeModal('clientDetailModal');
      UI.toast('🗑️ Client deleted', 'info');
      renderGrid();
    });
  }

  return { render, setTag, openAddModal, saveNew, openDetail, openEdit, saveEdit, deleteClient };
})();
