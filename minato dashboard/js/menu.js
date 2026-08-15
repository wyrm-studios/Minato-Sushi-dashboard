/**
 * MINATO SUSHI — menu.js + recipes.js combined
 * Menu catalog and Recipe (BOM) engine
 */

const MenuModule = (() => {
  function getData() { return Storage.get('menu') || []; }
  async function saveData(d) { await Storage.set('menu', d); }

  const DEFAULT_MENU_CATS = [
    "Signature Rolls",
    "Classic Rolls",
    "Specialty Rolls",
    "Nigiri & Sashimi",
    "Sushi Sets & Platters",
    "Sides & Starters",
    "Beverages"
  ];

  function render() {
    const container = document.getElementById('moduleContent');
    const data = getData();
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.menu && settings.categories.menu.length > 0) ? settings.categories.menu : DEFAULT_MENU_CATS;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">🍱 Menu Management</div>
          <div class="page-subtitle">${data.length} items · ${data.filter(m => m.isAvailable).length} available</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" onclick="MenuModule.openAdd()">+ Add Item</button>
        </div>
      </div>

      <div class="flex gap-2 mb-4" style="flex-wrap:wrap" id="menuCatFilters">
        <button class="btn btn-sm btn-primary" onclick="MenuModule.filterCat(this,'ALL')">All</button>
        ${cats.map(c => `<button class="btn btn-sm btn-secondary" onclick="MenuModule.filterCat(this,'${UI.escapeHtml(c)}')">${c}</button>`).join('')}
      </div>

      <div class="grid-3" id="menuGrid"></div>
    `;

    renderGrid(data, settings);
  }

  function filterCat(btn, cat) {
    document.querySelectorAll('#menuCatFilters .btn').forEach(b => {
      b.className = b === btn ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary';
    });
    const all = getData();
    const filtered = cat === 'ALL' ? all : all.filter(m => m.category === cat);
    renderGrid(filtered, Storage.get('settings') || {});
  }

  function renderGrid(data, settings) {
    const grid = document.getElementById('menuGrid');
    if (!grid) return;
    if (data.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">🍣</div><div class="empty-state-title">No menu items</div></div>`;
      return;
    }

    const recipes = Storage.get('recipes') || [];
    const stock = Storage.get('stock') || [];

    grid.innerHTML = data.map(item => {
      const recipe = recipes.find(r => r.menuItemId === item.id);
      const cost = computeCost(recipe, stock);
      const margin = item.price > 0 ? ((item.price - cost) / item.price * 100) : 0;

      return `
        <div class="card" style="cursor:pointer;transition:transform 0.2s,box-shadow 0.2s" onclick="MenuModule.openDetail('${item.id}')"
             onmouseenter="this.style.transform='translateY(-3px)';this.style.boxShadow='var(--shadow-lg)'"
             onmouseleave="this.style.transform='';this.style.boxShadow=''">
          <div style="background:var(--bg-card-subtle);padding:20px;text-align:center;position:relative;border-bottom:1px solid var(--border-light)">
            <div style="font-size:3rem">${item.emoji || '🍣'}</div>
            <div style="position:absolute;top:10px;right:10px">
              <label class="toggle-switch" onclick="event.stopPropagation()">
                <input type="checkbox" ${item.isAvailable ? 'checked' : ''} onchange="MenuModule.toggleAvail('${item.id}',this.checked)">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <span class="badge badge-gray" style="position:absolute;top:10px;left:10px">${item.category}</span>
          </div>
          <div class="card-body">
            <div class="font-semibold mb-1" style="font-size:0.88rem">${UI.escapeHtml(item.name)}</div>
            <div class="text-xs text-muted mb-3" style="line-height:1.5">${UI.escapeHtml((item.description || '').slice(0, 80))}${(item.description?.length || 0) > 80 ? '...' : ''}</div>
            <div class="flex justify-between items-center">
              <div>
                <div style="font-size:1.2rem;font-weight:900;color:var(--color-salmon)">${UI.formatCurrency(item.price, settings)}</div>
                <div class="text-xs text-muted">Cost: ${UI.formatCurrency(cost, settings)} · Margin: ${margin.toFixed(0)}%</div>
              </div>
              <span class="badge ${item.isAvailable ? 'badge-wasabi' : 'badge-red'}">${item.isAvailable ? '✅ Available' : '❌ Off'}</span>
            </div>
            <div class="flex justify-between items-center mt-3 pt-2" style="border-top:1px solid var(--border-light)">
              <button class="btn btn-sm btn-secondary" style="padding:3px 8px;font-size:0.75rem" onclick="event.stopPropagation();MenuModule.openEdit('${item.id}')">✏️ Edit</button>
              <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:3px 8px;font-size:0.75rem" onclick="event.stopPropagation();MenuModule.deleteItem('${item.id}')">🗑️ Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function computeCost(recipe, stock) {
    if (!recipe) return 0;
    return (recipe.ingredients || []).reduce((total, ing) => {
      const s = stock.find(s => s.id === ing.stockId);
      return total + (s ? s.costPerUnit * ing.quantity : 0);
    }, 0);
  }

  async function toggleAvail(id, val) {
    const data = getData();
    const idx = data.findIndex(m => m.id === id);
    if (idx < 0) return;
    data[idx].isAvailable = val;
    await saveData(data);
    UI.toast(`${val ? '✅ Enabled' : '⛔ Disabled'}: ${data[idx].name}`, 'info');
  }

  function openDetail(id) {
    const item = getData().find(m => m.id === id);
    if (!item) return;
    const settings = Storage.get('settings') || {};
    const recipes = Storage.get('recipes') || [];
    const stock = Storage.get('stock') || [];
    const recipe = recipes.find(r => r.menuItemId === id);
    const cost = computeCost(recipe, stock);
    const margin = item.price > 0 ? ((item.price - cost) / item.price * 100).toFixed(1) : '0';

    const ingRows = recipe ? recipe.ingredients.map(ing => {
      const s = stock.find(s => s.id === ing.stockId);
      const cost = s ? s.costPerUnit * ing.quantity : 0;
      return `<div class="bom-row">
        <div>${UI.escapeHtml(ing.name)}</div>
        <div>${ing.quantity} ${ing.unit}</div>
        <div>${UI.formatCurrency(s?.costPerUnit || 0, settings)}</div>
        <div>${UI.formatCurrency(cost, settings)}</div>
        <div></div>
      </div>`;
    }).join('') : '<div class="text-muted text-sm">No recipe linked.</div>';

    UI.createModal('menuDetailModal', `${item.emoji || '🍣'} ${UI.escapeHtml(item.name)}`,
      `<div class="flex gap-4 mb-4" style="flex-wrap:wrap">
        <div style="flex:1;min-width:200px">
          <div class="form-label mb-1">Category</div><div class="badge badge-gray mb-3">${UI.escapeHtml(item.category)}</div>
          <div class="form-label mb-1">Price</div><div style="font-size:1.4rem;font-weight:900;color:var(--color-salmon)">${UI.formatCurrency(item.price, settings)}</div>
          <div class="text-xs text-muted mt-1">Recipe Cost: ${UI.formatCurrency(cost, settings)} · Margin: ${margin}%</div>
          <div class="mt-3"><span class="badge ${item.isAvailable ? 'badge-wasabi' : 'badge-red'}">${item.isAvailable ? '✅ Available' : '❌ Off Menu'}</span></div>
        </div>
        <div style="flex:1;min-width:180px">
          <div class="form-label mb-1">Description</div>
          <div class="text-sm" style="line-height:1.6">${UI.escapeHtml(item.description || '—')}</div>
          ${item.prepTimeMin ? `<div class="text-xs text-muted mt-2">⏱️ Prep time: ~${item.prepTimeMin} min</div>` : ''}
        </div>
      </div>

      <div class="form-label mb-2">🥢 Recipe (Bill of Materials)</div>
      <div class="bom-table">
        <div class="bom-row bom-header"><div>Ingredient</div><div>Qty / Roll</div><div>Cost/Unit</div><div>Line Cost</div><div></div></div>
        ${ingRows}
      </div>
      <div class="flex justify-between mt-3 font-semibold" style="border-top:1px solid var(--border-light);padding-top:10px">
        <span>Total Recipe Cost</span>
        <span style="color:var(--color-salmon)">${UI.formatCurrency(cost, settings)}</span>
      </div>
      ${recipe?.prepNotes ? `<div class="alert-item alert-info mt-3"><div class="alert-item-icon">📝</div><div>${UI.escapeHtml(recipe.prepNotes)}</div></div>` : ''}`,

      `<button class="btn btn-ghost btn-sm" style="color:#dc2626" onclick="MenuModule.deleteItem('${id}')">🗑️ Delete</button>
       <button class="btn btn-secondary btn-sm" onclick="MenuModule.openEdit('${id}')">✏️ Edit</button>
       <button class="btn btn-primary btn-sm" onclick="UI.closeModal('menuDetailModal')">Close</button>`,
      'modal-lg'
    );
  }

  function openAdd() {
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.menu && settings.categories.menu.length > 0) ? settings.categories.menu : DEFAULT_MENU_CATS;
    UI.createModal('menuAddModal', '➕ Add Menu Item',
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Item Name *</label><input id="mnName" class="form-control" placeholder="e.g. Spicy Tuna Roll (8 pcs)"></div>
        <div class="form-group"><label class="form-label">Emoji</label><input id="mnEmoji" class="form-control" placeholder="🍣" style="font-size:1.5rem" maxlength="4" value="🍣"></div>
      </div>
      <div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Category</label>
          <select id="mnCat" class="form-control">${cats.map(c => `<option value="${c}">${c}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label class="form-label">Prep Time (min)</label><input id="mnPrep" class="form-control" type="number" min="1" value="8"></div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Price (${settings.business?.currency || '$'}) *</label><input id="mnPrice" class="form-control" type="number" min="0" step="0.5"></div>
      <div class="form-group mb-3"><label class="form-label">Description</label><textarea id="mnDesc" class="form-control" rows="2" placeholder="What makes this roll special..."></textarea></div>
      <div class="form-check"><input type="checkbox" id="mnAvail" checked><label class="form-label" for="mnAvail">Available on menu</label></div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('menuAddModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="MenuModule.saveNew()">🍣 Add to Menu</button>`,
      'modal-sm'
    );
  }

  async function saveNew() {
    const name = document.getElementById('mnName').value.trim();
    const price = parseFloat(document.getElementById('mnPrice').value) || 0;
    if (!name) { UI.toast('Name required', 'error'); return; }
    const data = getData();
    data.push({
      id: UI.genId('MENU'),
      name, price,
      emoji: document.getElementById('mnEmoji').value.trim() || '🍣',
      category: document.getElementById('mnCat').value,
      description: document.getElementById('mnDesc').value.trim(),
      prepTimeMin: parseInt(document.getElementById('mnPrep').value) || 8,
      isAvailable: document.getElementById('mnAvail').checked,
      recipeId: null
    });
    await saveData(data);
    UI.closeModal('menuAddModal');
    UI.toast(`✅ "${name}" added to menu`, 'success');
    render();
  }

  function openEdit(id) {
    const item = getData().find(m => m.id === id);
    if (!item) return;
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.menu && settings.categories.menu.length > 0) ? settings.categories.menu : DEFAULT_MENU_CATS;
    UI.closeModal('menuDetailModal');
    UI.createModal('menuEditModal', `✏️ Edit: ${UI.escapeHtml(item.name)}`,
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Item Name</label><input id="meName" class="form-control" value="${UI.escapeHtml(item.name)}"></div>
        <div class="form-group"><label class="form-label">Emoji</label><input id="meEmoji" class="form-control" value="${item.emoji || '🍣'}" style="font-size:1.4rem" maxlength="4"></div>
      </div>
      <div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Category</label>
          <select id="meCat" class="form-control">${cats.map(c => `<option value="${c}" ${c === item.category ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label class="form-label">Price</label><input id="mePrice" class="form-control" type="number" min="0" step="0.5" value="${item.price}"></div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Description</label><textarea id="meDesc" class="form-control" rows="2">${UI.escapeHtml(item.description || '')}</textarea></div>
      <div class="form-check"><input type="checkbox" id="meAvail" ${item.isAvailable ? 'checked' : ''}><label class="form-label" for="meAvail">Available</label></div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('menuEditModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="MenuModule.saveEdit('${id}')">💾 Save</button>`,
      'modal-sm'
    );
  }

  async function saveEdit(id) {
    const data = getData();
    const idx = data.findIndex(m => m.id === id);
    if (idx < 0) return;
    data[idx] = { ...data[idx],
      name: document.getElementById('meName').value.trim() || data[idx].name,
      emoji: document.getElementById('meEmoji').value.trim() || data[idx].emoji,
      category: document.getElementById('meCat').value,
      price: parseFloat(document.getElementById('mePrice').value) || data[idx].price,
      description: document.getElementById('meDesc').value.trim(),
      isAvailable: document.getElementById('meAvail').checked
    };
    await saveData(data);
    UI.closeModal('menuEditModal');
    UI.toast('✅ Menu item updated', 'success');
    render();
  }

  function deleteItem(id) {
    const item = getData().find(m => m.id === id);
    UI.confirm(`Delete "${item?.name}" from menu?`, 'Delete Menu Item?', async () => {
      const data = getData().filter(m => m.id !== id);
      await saveData(data);
      UI.closeModal('menuDetailModal');
      UI.toast('🗑️ Item removed from menu', 'info');
      render();
    });
  }

  return { render, filterCat, toggleAvail, openDetail, openAdd, saveNew, openEdit, saveEdit, deleteItem };
})();
