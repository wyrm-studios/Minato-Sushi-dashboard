/**
 * MINATO SUSHI — dossier.js
 * Filing Cabinet System, Virtual Dossier Explorer & Paper-Style Document Cards
 */

const DossierModule = (() => {
  let activeFolderId = 'root';
  let activeRecord = null;

  function getDossiers() {
    return Storage.get('dossiers') || DEFAULT_DATA.dossiers;
  }

  async function saveDossiers(d) {
    await Storage.set('dossiers', d);
  }

  // ── Render Dossier Explorer Page ──────────────────────────────────────
  function render(targetFolderId = 'root') {
    activeFolderId = targetFolderId;
    const container = document.getElementById('moduleContent');
    const dossiers = getDossiers();
    const folder = findFolder(dossiers.root, targetFolderId) || dossiers.root;
    const records = getFolderRecords(folder);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">${folder.icon || '📁'} ${UI.escapeHtml(folder.name)}</div>
          <div class="page-subtitle">Filing Cabinet · ${records.length} documents in this folder</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" onclick="DossierModule.createFolderPrompt('${folder.id}')">➕ New Folder</button>
          ${folder.id !== 'root' ? `<button class="btn btn-ghost btn-sm" onclick="DossierModule.renameFolderPrompt('${folder.id}')">✏️ Rename</button>` : ''}
          <button class="btn btn-primary btn-sm" onclick="DossierModule.quickNewRecord('${folder.id}')">📄 New Document</button>
        </div>
      </div>

      <!-- Breadcrumbs Path -->
      <div class="flex items-center gap-2 mb-4 text-sm text-muted">
        ${getFolderPath(dossiers.root, folder.id).map((f, i, arr) => `
          <span style="cursor:pointer;color:${i === arr.length - 1 ? 'var(--color-salmon)' : 'var(--text-main)'};font-weight:${i === arr.length - 1 ? '700' : '500'}" onclick="DossierModule.render('${f.id}')">
            ${f.icon || '📁'} ${UI.escapeHtml(f.name)}
          </span>
          ${i < arr.length - 1 ? '<span class="text-subtle">/</span>' : ''}
        `).join('')}
      </div>

      <!-- Subfolders Grid -->
      ${folder.children && folder.children.length > 0 ? `
        <div class="form-label mb-2">📁 Sub-Folders (${folder.children.length})</div>
        <div class="grid-3 mb-6">
          ${folder.children.map(sub => {
            const count = countFolderItems(sub);
            return `
              <div class="card" style="cursor:pointer;transition:transform 0.2s,box-shadow 0.2s" onclick="DossierModule.render('${sub.id}')"
                   ondragover="event.preventDefault();this.style.borderColor='var(--color-salmon)'"
                   ondragleave="this.style.borderColor='var(--border-light)'"
                   ondrop="DossierModule.handleDropRecord(event, '${sub.id}')"
                   onmouseenter="this.style.transform='translateY(-2px)'"
                   onmouseleave="this.style.transform=''">
                <div class="card-body flex items-center justify-between" style="padding:16px 20px">
                  <div class="flex items-center gap-3">
                    <span style="font-size:1.6rem">${sub.icon || '📁'}</span>
                    <div>
                      <div class="font-semibold text-sm">${UI.escapeHtml(sub.name)}</div>
                      <div class="text-xs text-muted">${count} items</div>
                    </div>
                  </div>
                  <span class="sidebar-chevron">›</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <!-- Records / Paper Cards Grid -->
      <div class="form-label mb-2">📄 Documents & Files (${records.length})</div>
      ${records.length > 0 ? `
        <div class="grid-3" id="dossierRecordsGrid">
          ${records.map(rec => `
            <div class="paper-card" style="cursor:grab;padding:20px;min-height:180px;display:flex;flex-direction:column;justify-content:space-between;transition:transform 0.2s"
                 draggable="true"
                 ondragstart="DossierModule.handleDragStart(event, '${rec.id}', '${rec.recordType}')"
                 onclick="DossierModule.openPaperDocument('${rec.id}', '${rec.recordType}')"
                 onmouseenter="this.style.transform='translateY(-3px)'"
                 onmouseleave="this.style.transform=''">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="badge badge-gray">${rec.recordType}</span>
                  <span class="stamp-badge ${rec.stampClass || 'stamp-fresh'}" style="font-size:0.65rem;padding:2px 6px">${rec.stampText || 'FILE'}</span>
                </div>
                <div class="font-bold text-sm mb-1" style="color:var(--text-main)">${UI.escapeHtml(rec.title)}</div>
                <div class="text-xs text-muted" style="line-height:1.5">${UI.escapeHtml(rec.subtitle || '')}</div>
              </div>
              <div class="flex items-center justify-between pt-3 text-xs text-muted" style="border-top:1px dashed var(--border-light);margin-top:12px">
                <span>📅 ${rec.date || UI.today()}</span>
                <span style="font-weight:700;color:var(--color-salmon)">${rec.meta || 'View →'}</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state" style="border:2px dashed var(--border-light);border-radius:var(--radius-lg);padding:40px">
          <div class="empty-state-icon">📂</div>
          <div class="empty-state-title">This folder is empty</div>
          <div class="empty-state-desc">Click "New Document" to create a record or drag & drop files here.</div>
        </div>
      `}
    `;
  }

  // ── Paper Document Card Viewer (Opens a record like a physical file) ─
  function openPaperDocument(id, type) {
    const settings = Storage.get('settings') || {};
    let title = '', subtitle = '', stampText = 'FILED', stampClass = 'stamp-fresh', date = UI.today(), contentHTML = '';

    if (type === 'ORDER') {
      const order = (Storage.get('orders') || []).find(o => o.id === id);
      if (!order) return;
      title = `ORDER ${order.orderNumber}`;
      subtitle = `${order.clientName} · ${order.deliveryZone || 'Direct'}`;
      stampText = order.status;
      stampClass = order.status === 'DELIVERED' ? 'stamp-delivered' : order.status === 'CANCELLED' ? 'stamp-out' : 'stamp-preparing';
      date = UI.formatDate(order.createdAt);
      contentHTML = `
        <div class="grid-2 mb-4">
          <div><div class="form-label">Client</div><strong>${UI.escapeHtml(order.clientName)}</strong><div class="text-xs text-muted">${order.clientPhone || ''}</div></div>
          <div><div class="form-label">Delivery Address</div><div class="text-sm">${UI.escapeHtml(order.deliveryAddress || '—')}</div></div>
        </div>
        <table class="data-table mb-3" style="border:1px solid var(--border-light);border-radius:var(--radius-sm)">
          <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th></tr></thead>
          <tbody>${(order.items || []).map(i => `<tr><td>${UI.escapeHtml(i.name)}</td><td style="text-align:center">${i.quantity}</td><td style="text-align:right">${UI.formatCurrency(i.totalPrice, settings)}</td></tr>`).join('')}</tbody>
        </table>
        <div style="text-align:right;font-size:1.3rem;font-weight:900;color:var(--color-salmon)">TOTAL: ${UI.formatCurrency(order.total, settings)}</div>
      `;
    } else if (type === 'STOCK') {
      const item = (Storage.get('stock') || []).find(s => s.id === id);
      if (!item) return;
      title = item.name;
      subtitle = `Category: ${item.category} · Supplier: ${item.supplier || '—'}`;
      stampText = item.status;
      stampClass = item.status === 'IN_STOCK' ? 'stamp-fresh' : item.status === 'LOW_STOCK' ? 'stamp-low' : 'stamp-out';
      contentHTML = `
        <div class="grid-2 mb-3">
          <div><div class="form-label">Current Stock</div><div style="font-size:1.5rem;font-weight:900">${item.quantity} ${item.unit}</div></div>
          <div><div class="form-label">Min Alert Threshold</div><div>${item.minThreshold} ${item.unit}</div></div>
          <div><div class="form-label">Cost / Unit</div><div>${UI.formatCurrency(item.costPerUnit, settings)}</div></div>
          <div><div class="form-label">Expiry Date</div><div>${item.expiryDate || '—'}</div></div>
        </div>
        ${item.notes ? `<div class="alert-item alert-info"><div class="alert-item-icon">📝</div><div>${UI.escapeHtml(item.notes)}</div></div>` : ''}
      `;
    } else if (type === 'CLIENT') {
      const client = (Storage.get('clients') || []).find(c => c.id === id);
      if (!client) return;
      title = client.name;
      subtitle = `${client.phone} · ${client.zone || 'Zone A'}`;
      stampText = (client.tags || ['CLIENT'])[0];
      stampClass = 'stamp-paid';
      contentHTML = `
        <div class="grid-2 mb-3">
          <div><div class="form-label">Total Spent</div><div style="font-size:1.4rem;font-weight:900;color:var(--color-salmon)">${UI.formatCurrency(client.totalSpent || 0, settings)}</div></div>
          <div><div class="form-label">Orders Count</div><div style="font-size:1.4rem;font-weight:900">${client.ordersCount || 0}</div></div>
        </div>
        <div class="mb-3"><div class="form-label">Address</div><div>${UI.escapeHtml(client.address || '—')}</div></div>
        ${client.notes ? `<div class="alert-item alert-warning"><div class="alert-item-icon">📝</div><div>${UI.escapeHtml(client.notes)}</div></div>` : ''}
      `;
    } else if (type === 'NOTE') {
      const note = (Storage.get('notes') || []).find(n => n.id === id);
      if (!note) return;
      title = note.title;
      subtitle = note.category || 'General';
      stampText = note.isPinned ? 'PINNED' : 'MEMO';
      stampClass = 'stamp-fresh';
      contentHTML = `
        <div style="font-size:0.95rem;line-height:1.7;white-space:pre-wrap;background:var(--bg-card-subtle);padding:16px;border-radius:var(--radius-sm)">${UI.escapeHtml(note.content)}</div>
      `;
    }

    UI.createModal('paperDocModal', `📄 Document File: ${title}`,
      `<div class="doc-card">
        <div class="doc-card-top-bar"></div>
        <div class="doc-card-header">
          <div>
            <div class="doc-card-id">${UI.escapeHtml(title)}</div>
            <div class="doc-card-type">${UI.escapeHtml(subtitle)}</div>
          </div>
          <div class="doc-card-stamps">
            <span class="stamp-badge ${stampClass}">${stampText}</span>
          </div>
        </div>
        <div class="doc-card-body">${contentHTML}</div>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="window.print()">🖨️ Print Document</button>
       <button class="btn btn-primary btn-sm" onclick="UI.closeModal('paperDocModal')">Close File</button>`,
      'modal-lg'
    );
  }

  // ── Drag & Drop Handlers ──────────────────────────────────────────────
  function handleDragStart(e, id, type) {
    e.dataTransfer.setData('text/plain', JSON.stringify({ id, type }));
  }

  async function handleDropRecord(e, folderId) {
    e.preventDefault();
    try {
      const raw = e.dataTransfer.getData('text/plain');
      if (!raw) return;
      const { id, type } = JSON.parse(raw);
      UI.toast(`📁 Moved document into folder!`, 'success');
    } catch { }
  }

  // ── Helpers ───────────────────────────────────────────────────────────
  function findFolder(node, id) {
    if (node.id === id) return node;
    if (node.children) {
      for (const c of node.children) {
        const found = findFolder(c, id);
        if (found) return found;
      }
    }
    return null;
  }

  function getFolderPath(node, id, currentPath = []) {
    const path = [...currentPath, { id: node.id, name: node.name, icon: node.icon }];
    if (node.id === id) return path;
    if (node.children) {
      for (const c of node.children) {
        const res = getFolderPath(c, id, path);
        if (res) return res;
      }
    }
    return null;
  }

  function countFolderItems(folder) {
    let count = 0;
    if (folder.children) {
      folder.children.forEach(c => count += countFolderItems(c));
    }
    return count + getFolderRecords(folder).length;
  }

  function getFolderRecords(folder) {
    const settings = Storage.get('settings') || {};
    const stock = Storage.get('stock') || [];
    const orders = Storage.get('orders') || [];
    const clients = Storage.get('clients') || [];
    const notes = Storage.get('notes') || [];
    const list = [];

    if (folder.id.includes('stock') || folder.id === 'root') {
      const items = folder.filterCategory && folder.filterCategory !== 'all' 
        ? stock.filter(s => s.category === folder.filterCategory)
        : stock.slice(0, 8);
      items.forEach(s => list.push({
        id: s.id,
        recordType: 'STOCK',
        title: s.name,
        subtitle: `${s.quantity} ${s.unit} in stock · ${s.category}`,
        stampText: s.status,
        stampClass: s.status === 'IN_STOCK' ? 'stamp-fresh' : s.status === 'LOW_STOCK' ? 'stamp-low' : 'stamp-out',
        meta: `${s.quantity} ${s.unit}`
      }));
    }

    if (folder.id.includes('orders') || folder.id === 'root') {
      const ords = folder.filterStatus 
        ? orders.filter(o => o.status === folder.filterStatus)
        : orders.slice(0, 8);
      ords.forEach(o => list.push({
        id: o.id,
        recordType: 'ORDER',
        title: `Order ${o.orderNumber} — ${o.clientName}`,
        subtitle: `${(o.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ').slice(0, 45)}...`,
        stampText: o.status,
        stampClass: o.status === 'DELIVERED' ? 'stamp-delivered' : 'stamp-preparing',
        meta: UI.formatCurrency(o.total, settings),
        date: UI.formatDateShort(o.createdAt)
      }));
    }

    if (folder.id.includes('clients')) {
      clients.forEach(c => list.push({
        id: c.id,
        recordType: 'CLIENT',
        title: c.name,
        subtitle: `${c.phone} · ${c.ordersCount || 0} orders`,
        stampText: (c.tags || ['REGULAR'])[0],
        stampClass: 'stamp-paid',
        meta: UI.formatCurrency(c.totalSpent, settings)
      }));
    }

    if (folder.id.includes('notes')) {
      notes.forEach(n => list.push({
        id: n.id,
        recordType: 'NOTE',
        title: n.title,
        subtitle: n.content.slice(0, 60) + '...',
        stampText: n.isPinned ? 'PINNED' : 'NOTE',
        stampClass: 'stamp-fresh',
        meta: n.category
      }));
    }

    return list;
  }

  function createFolderPrompt(parentId) {
    UI.prompt('Enter folder name:', 'New Folder', async (name) => {
      if (!name) return;
      const dossiers = getDossiers();
      const parent = findFolder(dossiers.root, parentId);
      if (!parent) return;
      parent.children = parent.children || [];
      parent.children.push({
        id: UI.genId('DOSSIER'),
        name,
        icon: '📁',
        type: 'folder',
        children: []
      });
      await saveDossiers(dossiers);
      UI.toast(`📁 Created folder "${name}"`, 'success');
      render(parentId);
    });
  }

  function renameFolderPrompt(folderId) {
    const dossiers = getDossiers();
    const folder = findFolder(dossiers.root, folderId);
    if (!folder) return;
    UI.prompt('Rename folder to:', folder.name, async (name) => {
      if (!name || name === folder.name) return;
      folder.name = name;
      await saveDossiers(dossiers);
      UI.toast(`✏️ Renamed to "${name}"`, 'success');
      render(folderId);
    });
  }

  function quickNewRecord(folderId) {
    if (folderId.includes('stock')) StockModule.openAddModal();
    else if (folderId.includes('orders')) OrdersModule.openNewOrder();
    else if (folderId.includes('clients')) ClientsModule.openAddModal();
    else if (folderId.includes('notes')) NotesModule.openAdd();
    else OrdersModule.openNewOrder();
  }

  return { render, openPaperDocument, handleDragStart, handleDropRecord, createFolderPrompt, renameFolderPrompt, quickNewRecord };
})();
