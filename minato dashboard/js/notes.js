/**
 * MINATO SUSHI — notes.js
 * Sticky note board
 */

const NotesModule = (() => {
  function getData() { return Storage.get('notes') || []; }
  async function saveData(d) { await Storage.set('notes', d); }

  const COLORS = ['yellow', 'salmon', 'green', 'blue', 'purple'];
  const COLOR_LABELS = { yellow: '🟡 Yellow', salmon: '🔴 Salmon', green: '🟢 Green', blue: '🔵 Blue', purple: '🟣 Purple' };

  function render() {
    const container = document.getElementById('moduleContent');
    const data = getData();
    const pinned = data.filter(n => n.isPinned);
    const rest = data.filter(n => !n.isPinned);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">📌 Notes & Docs</div>
          <div class="page-subtitle">${data.length} notes · ${pinned.length} pinned</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" onclick="NotesModule.openAdd()">+ New Note</button>
        </div>
      </div>
      ${pinned.length > 0 ? `<div class="form-label mb-3">📌 Pinned</div><div class="notes-board mb-6" id="pinnedBoard"></div>` : ''}
      ${rest.length > 0 ? `<div class="form-label mb-3">All Notes</div><div class="notes-board" id="allBoard"></div>` : ''}
      ${data.length === 0 ? `<div class="empty-state"><div class="empty-state-icon">📌</div><div class="empty-state-title">No notes yet</div><div class="empty-state-desc">Create your first sticky note with the button above.</div></div>` : ''}
    `;

    if (pinned.length > 0) renderBoard(pinned, 'pinnedBoard');
    if (rest.length > 0) renderBoard(rest, 'allBoard');
  }

  function renderBoard(data, containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = data.map(n => `
      <div class="sticky-note sticky-note-${n.color || 'yellow'} ${n.isPinned ? 'pinned' : ''}" onclick="NotesModule.openEdit('${n.id}')">
        <div class="sticky-note-title">${UI.escapeHtml(n.title)}</div>
        <div class="sticky-note-content">${UI.escapeHtml(n.content)}</div>
        <div class="sticky-note-meta">${n.category ? '📁 ' + n.category + ' · ' : ''}${UI.formatDateShort(n.updatedAt)}</div>
        <div onclick="event.stopPropagation()" style="margin-top:10px;display:flex;gap:6px;align-items:center;justify-content:space-between">
          <button class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:0.75rem" onclick="NotesModule.togglePin('${n.id}')" title="${n.isPinned ? 'Unpin' : 'Pin'}">${n.isPinned ? '📌 Pinned' : '📍 Pin'}</button>
          <div class="flex gap-1">
            <button class="btn btn-secondary btn-sm" style="padding:2px 8px;font-size:0.75rem" onclick="NotesModule.openEdit('${n.id}')">✏️ Edit</button>
            <button class="btn btn-ghost btn-sm" style="color:#dc2626;padding:2px 8px;font-size:0.75rem" onclick="NotesModule.deleteNote('${n.id}')">🗑️ Remove</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function openAdd() {
    UI.createModal('noteAddModal', '📌 New Note',
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Title *</label><input id="nTitle" class="form-control" placeholder="Note title..."></div>
        <div class="form-group"><label class="form-label">Color</label>
          <select id="nColor" class="form-control">
            ${COLORS.map(c => `<option value="${c}">${COLOR_LABELS[c]}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Content *</label><textarea id="nContent" class="form-control" rows="5" placeholder="Write your note here..."></textarea></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Category</label>
          <select id="nCat" class="form-control">
            <option>Recipes & Prep</option><option>Quality & Hygiene</option><option>Logistics</option><option>Suppliers</option><option>General</option>
          </select>
        </div>
        <div class="form-group" style="justify-content:flex-end">
          <label class="form-label" style="visibility:hidden">Pin</label>
          <label class="form-check"><input type="checkbox" id="nPin"><span class="form-label" style="font-weight:400">📌 Pin to top</span></label>
        </div>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('noteAddModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="NotesModule.saveNew()">📌 Save Note</button>`,
      'modal-sm'
    );
  }

  async function saveNew() {
    const title = document.getElementById('nTitle').value.trim();
    const content = document.getElementById('nContent').value.trim();
    if (!title || !content) { UI.toast('Title and content are required', 'error'); return; }
    const data = getData();
    data.push({
      id: UI.genId('NOTE'),
      title, content,
      color: document.getElementById('nColor').value,
      category: document.getElementById('nCat').value,
      isPinned: document.getElementById('nPin').checked,
      updatedAt: UI.now()
    });
    await saveData(data);
    UI.closeModal('noteAddModal');
    UI.toast('✅ Note saved', 'success');
    render();
  }

  function openEdit(id) {
    const note = getData().find(n => n.id === id);
    if (!note) return;
    UI.createModal('noteEditModal', '✏️ Edit Note',
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Title</label><input id="neTitle" class="form-control" value="${UI.escapeHtml(note.title)}"></div>
        <div class="form-group"><label class="form-label">Color</label>
          <select id="neColor" class="form-control">
            ${COLORS.map(c => `<option value="${c}" ${c === note.color ? 'selected' : ''}>${COLOR_LABELS[c]}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Content</label><textarea id="neContent" class="form-control" rows="6">${UI.escapeHtml(note.content)}</textarea></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Category</label>
          <select id="neCat" class="form-control">
            ${['Recipes & Prep','Quality & Hygiene','Logistics','Suppliers','General'].map(c => `<option ${c === note.category ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group" style="justify-content:flex-end">
          <label class="form-label" style="visibility:hidden">Pin</label>
          <label class="form-check"><input type="checkbox" id="nePin" ${note.isPinned ? 'checked' : ''}><span class="form-label" style="font-weight:400">📌 Pinned</span></label>
        </div>
      </div>`,
      `<button class="btn btn-ghost btn-sm" style="color:#dc2626" onclick="NotesModule.deleteNote('${id}')">🗑️ Delete</button>
       <button class="btn btn-secondary btn-sm" onclick="UI.closeModal('noteEditModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="NotesModule.saveEdit('${id}')">💾 Save</button>`,
      'modal-sm'
    );
  }

  async function saveEdit(id) {
    const data = getData();
    const idx = data.findIndex(n => n.id === id);
    if (idx < 0) return;
    data[idx] = { ...data[idx],
      title: document.getElementById('neTitle').value.trim() || data[idx].title,
      content: document.getElementById('neContent').value.trim(),
      color: document.getElementById('neColor').value,
      category: document.getElementById('neCat').value,
      isPinned: document.getElementById('nePin').checked,
      updatedAt: UI.now()
    };
    await saveData(data);
    UI.closeModal('noteEditModal');
    UI.toast('✅ Note updated', 'success');
    render();
  }

  async function togglePin(id) {
    const data = getData();
    const idx = data.findIndex(n => n.id === id);
    if (idx < 0) return;
    data[idx].isPinned = !data[idx].isPinned;
    await saveData(data);
    render();
  }

  async function deleteNote(id) {
    UI.confirm('Delete this note?', 'Delete Note?', async () => {
      const data = getData().filter(n => n.id !== id);
      await saveData(data);
      UI.closeModal('noteEditModal');
      UI.toast('🗑️ Note deleted', 'info');
      render();
    });
  }

  return { render, openAdd, saveNew, openEdit, saveEdit, togglePin, deleteNote };
})();
