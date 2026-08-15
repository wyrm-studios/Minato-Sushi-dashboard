/**
 * MINATO SUSHI — ui.js
 * UI utilities: toast, modals, confirm dialogs, search, global state
 */

const UI = (() => {
  // ── Toast Notifications ──────────────────────────────────────────────
  function toast(message, type = 'info', duration = 3500) {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <div class="toast-icon">${icons[type]}</div>
      <div class="toast-content">
        <div class="toast-msg">${message}</div>
      </div>
      <button class="toast-close" onclick="this.closest('.toast').remove()">✕</button>
    `;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('removing');
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  // ── Modal Management ──────────────────────────────────────────────────
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('active');
      el.addEventListener('click', (e) => {
        if (e.target === el) closeModal(id);
      }, { once: true });
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  function createModal(id, title, bodyHTML, footerHTML = '', size = '') {
    let el = document.getElementById(id);
    if (el) el.remove();

    el = document.createElement('div');
    el.className = 'modal-overlay';
    el.id = id;
    el.innerHTML = `
      <div class="modal ${size}">
        <div class="modal-header">
          <div class="modal-title">${title}</div>
          <button class="modal-close" onclick="UI.closeModal('${id}')">✕</button>
        </div>
        <div class="modal-body">${bodyHTML}</div>
        ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
      </div>
    `;
    document.body.appendChild(el);
    setTimeout(() => openModal(id), 10);
    return el;
  }

  // ── Confirm Dialog ────────────────────────────────────────────────────
  function confirm(message, title = 'Are you sure?', onConfirm = () => {}, danger = true) {
    const id = 'confirmModal';
    createModal(id,
      `<span style="color:${danger ? '#dc2626' : 'var(--text-main)'}">⚠️ ${title}</span>`,
      `<p style="font-size:0.88rem;color:var(--text-muted);line-height:1.6;">${message}</p>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('${id}')">Cancel</button>
       <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" id="confirmOkBtn">Confirm</button>`,
      'modal-sm'
    );
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      closeModal(id);
      onConfirm();
    });
  }

  // ── Prompt / Rename Dialog ────────────────────────────────────────────
  function prompt(message, defaultVal = '', onOk = () => {}) {
    const id = 'promptModal';
    createModal(id, '✏️ Rename',
      `<p class="text-sm text-muted mb-3">${message}</p>
       <input id="promptInput" class="form-control" value="${escapeHtml(defaultVal)}" placeholder="Enter new name...">`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('${id}')">Cancel</button>
       <button class="btn btn-primary btn-sm" id="promptOkBtn">Save</button>`,
      'modal-sm'
    );
    const input = document.getElementById('promptInput');
    setTimeout(() => { input.focus(); input.select(); }, 100);
    const save = () => { closeModal(id); onOk(input.value.trim()); };
    document.getElementById('promptOkBtn').addEventListener('click', save);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
  }

  // ── Global Search ─────────────────────────────────────────────────────
  function setupGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    if (!input) return;
    const resultsEl = document.getElementById('searchResults');
    let timeout;

    input.addEventListener('input', () => {
      clearTimeout(timeout);
      const q = input.value.trim().toLowerCase();
      if (!q || q.length < 2) { if (resultsEl) resultsEl.classList.add('hidden'); return; }
      timeout = setTimeout(() => performSearch(q, resultsEl), 250);
    });

    input.addEventListener('blur', () => {
      setTimeout(() => { if (resultsEl) resultsEl.classList.add('hidden'); }, 200);
    });
  }

  function performSearch(q, container) {
    const results = [];
    const stock = Storage.get('stock') || [];
    const orders = Storage.get('orders') || [];
    const clients = Storage.get('clients') || [];
    const menu = Storage.get('menu') || [];
    const notes = Storage.get('notes') || [];

    stock.forEach(i => {
      if (i.name?.toLowerCase().includes(q)) results.push({ icon: '📦', label: i.name, sub: `Stock · ${i.category}`, action: () => App.navigate('stock') });
    });
    orders.forEach(o => {
      if ((o.orderNumber + o.clientName).toLowerCase().includes(q)) results.push({ icon: '📜', label: `Order ${o.orderNumber} — ${o.clientName}`, sub: `Orders · ${o.status}`, action: () => App.navigate('orders', o.id) });
    });
    clients.forEach(c => {
      if ((c.name + c.phone).toLowerCase().includes(q)) results.push({ icon: '👤', label: c.name, sub: `Clients · ${c.tags?.join(', ')}`, action: () => App.navigate('clients', c.id) });
    });
    menu.forEach(m => {
      if (m.name?.toLowerCase().includes(q)) results.push({ icon: '🍣', label: m.name, sub: `Menu · ${m.category}`, action: () => App.navigate('menu', m.id) });
    });
    notes.forEach(n => {
      if ((n.title + n.content).toLowerCase().includes(q)) results.push({ icon: '📌', label: n.title, sub: `Notes · ${n.category}`, action: () => App.navigate('notes', n.id) });
    });

    if (!container) return;
    if (results.length === 0) {
      container.innerHTML = `<div class="search-no-results">No results for "<strong>${escapeHtml(q)}</strong>"</div>`;
    } else {
      container.innerHTML = results.slice(0, 8).map((r, i) => `
        <div class="search-result-item" data-idx="${i}">
          <span class="search-result-icon">${r.icon}</span>
          <div>
            <div class="search-result-label">${r.label}</div>
            <div class="search-result-sub">${r.sub}</div>
          </div>
        </div>
      `).join('');
      container.querySelectorAll('.search-result-item').forEach((el, i) => {
        el.addEventListener('click', () => { results[i].action(); container.classList.add('hidden'); document.getElementById('globalSearchInput').value = ''; });
      });
    }
    container.classList.remove('hidden');
  }

  // ── Notification Panel ────────────────────────────────────────────────
  function buildNotifications() {
    const alerts = [];
    const stock = Storage.get('stock') || [];
    const orders = Storage.get('orders') || [];
    const today = new Date().toISOString().slice(0, 10);
    const soon = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    stock.filter(i => i.status === 'OUT_OF_STOCK').forEach(i => {
      alerts.push({ icon: '🔴', title: 'Out of Stock', msg: i.name, time: 'Now' });
    });
    stock.filter(i => i.status === 'LOW_STOCK').forEach(i => {
      alerts.push({ icon: '🟠', title: 'Low Stock Warning', msg: i.name, time: 'Now' });
    });
    stock.filter(i => i.expiryDate && i.expiryDate <= soon).forEach(i => {
      alerts.push({ icon: '⏰', title: 'Expiry Alert', msg: `${i.name} expires ${i.expiryDate}`, time: i.expiryDate });
    });
    orders.filter(o => o.status === 'PENDING').forEach(o => {
      alerts.push({ icon: '📋', title: 'Pending Order', msg: `${o.orderNumber} — ${o.clientName}`, time: formatTime(o.createdAt) });
    });

    const badge = document.getElementById('notifBadge');
    if (badge) { badge.textContent = alerts.length; badge.style.display = alerts.length ? 'flex' : 'none'; }

    const list = document.getElementById('notifList');
    if (!list) return;
    if (alerts.length === 0) {
      list.innerHTML = `<div class="empty-state" style="padding:24px"><div class="empty-state-icon">🔔</div><div class="text-muted text-sm">All clear! No alerts.</div></div>`;
    } else {
      list.innerHTML = alerts.map(a => `
        <div class="notif-item">
          <div class="notif-item-icon">${a.icon}</div>
          <div class="notif-item-content">
            <div class="notif-item-title">${a.title}</div>
            <div class="notif-item-msg">${a.msg}</div>
            <div class="notif-item-time">${a.time}</div>
          </div>
        </div>
      `).join('');
    }
  }

  // ── Editable Label (click-to-rename) ─────────────────────────────────
  function makeEditable(el, onSave) {
    el.classList.add('editable-field');
    el.title = 'Click to rename';
    el.addEventListener('click', () => {
      const original = el.textContent.trim();
      el.contentEditable = true;
      el.classList.add('editing');
      el.focus();
      document.execCommand('selectAll', false, null);

      const finish = () => {
        el.contentEditable = false;
        el.classList.remove('editing');
        const newVal = el.textContent.trim() || original;
        el.textContent = newVal;
        if (newVal !== original) onSave(newVal);
      };
      el.addEventListener('blur', finish, { once: true });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } if (e.key === 'Escape') { el.textContent = original; el.blur(); } });
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────
  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatCurrency(amount, settings) {
    const s = settings || Storage.get('settings');
    const sym = s?.business?.currency ?? '$';
    const pos = s?.business?.currencyPosition ?? 'before';
    const formatted = Number(amount ?? 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return pos === 'before' ? `${sym}${formatted}` : `${formatted}${sym}`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return iso; }
  }

  function formatTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    } catch { return iso; }
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    } catch { return iso; }
  }

  function today() { return new Date().toISOString().slice(0, 10); }
  function now() { return new Date().toISOString(); }
  function genId(prefix = 'ID') { return `${prefix}-${Date.now().toString(36).toUpperCase()}`; }

  function getStatusBadgeClass(status) {
    const map = {
      'IN_STOCK': 'status-in-stock',
      'LOW_STOCK': 'status-low',
      'OUT_OF_STOCK': 'status-out',
      'PENDING': 'status-pending',
      'PREPARING': 'status-preparing',
      'OUT_FOR_DELIVERY': 'status-out-delivery',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled',
    };
    return map[status] || 'badge-gray';
  }

  function getStatusLabel(status) {
    const map = {
      'IN_STOCK': '✅ In Stock',
      'LOW_STOCK': '⚠️ Low',
      'OUT_OF_STOCK': '❌ Out',
      'PENDING': '⏳ Pending',
      'PREPARING': '🔪 Preparing',
      'OUT_FOR_DELIVERY': '🛵 On the Way',
      'DELIVERED': '✅ Delivered',
      'CANCELLED': '❌ Cancelled',
    };
    return map[status] || status;
  }

  function debounce(fn, delay = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  }

  return {
    toast, openModal, closeModal, createModal, confirm, prompt,
    setupGlobalSearch, buildNotifications, makeEditable,
    escapeHtml, formatCurrency, formatDate, formatTime, formatDateShort,
    today, now, genId, getStatusBadgeClass, getStatusLabel, debounce
  };
})();
