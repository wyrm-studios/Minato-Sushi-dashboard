/**
 * MINATO SUSHI — settings.js
 * Settings module: storage, appearance, rename, custom columns, backups
 */

const SettingsModule = (() => {
  function getData() { return Storage.get('settings') || {}; }

  function render() {
    const container = document.getElementById('moduleContent');
    const settings = getData();
    const storageInfo = Storage.getStorageInfo();

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">⚙️ Settings</div>
          <div class="page-subtitle">Customize your Minato Sushi dashboard</div>
        </div>
      </div>

      <!-- Business Info -->
      <div class="card mb-6">
        <div class="card-header"><div class="card-title">🏮 Business Info</div></div>
        <div class="card-body">
          <div class="settings-section">
            <div class="settings-row">
              <div class="settings-row-info"><div class="settings-row-label">Restaurant Name</div><div class="settings-row-desc">Displayed in sidebar and receipts</div></div>
              <div class="settings-row-control">
                <input id="stBizName" class="form-control" value="${UI.escapeHtml(settings.business?.name || 'MINATO SUSHI')}" style="width:200px">
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-row-info"><div class="settings-row-label">Tagline</div></div>
              <div class="settings-row-control">
                <input id="stTagline" class="form-control" value="${UI.escapeHtml(settings.business?.tagline || '')}" style="width:240px">
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-row-info"><div class="settings-row-label">Owner Name</div></div>
              <div class="settings-row-control">
                <input id="stOwner" class="form-control" value="${UI.escapeHtml(settings.business?.owner || '')}" style="width:180px">
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-row-info"><div class="settings-row-label">Currency Symbol</div><div class="settings-row-desc">Used everywhere on the dashboard</div></div>
              <div class="settings-row-control">
                <input id="stCurrency" class="form-control" value="${UI.escapeHtml(settings.business?.currency || '$')}" style="width:60px;text-align:center;font-size:1.2rem">
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-row-info"><div class="settings-row-label">Default Delivery Fee</div></div>
              <div class="settings-row-control">
                <input id="stDelivFee" class="form-control" type="number" min="0" step="0.5" value="${settings.business?.defaultDeliveryFee || 3.5}" style="width:100px">
              </div>
            </div>
            <div class="settings-row" style="border:none">
              <div></div>
              <div class="settings-row-control">
                <button class="btn btn-primary btn-sm" onclick="SettingsModule.saveBusiness()">💾 Save Business Info</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Appearance -->
      <div class="card mb-6">
        <div class="card-header"><div class="card-title">🎨 Appearance</div></div>
        <div class="card-body">
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Dark Mode</div><div class="settings-row-desc">Toggle between light and dark theme</div></div>
            <div class="settings-row-control">
              <label class="toggle-switch">
                <input type="checkbox" id="stDarkMode" ${document.body.classList.contains('theme-dark') ? 'checked' : ''} onchange="SettingsModule.toggleDark(this.checked)">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Accent Color</div><div class="settings-row-desc">Primary color used across the dashboard</div></div>
            <div class="settings-row-control">
              <div class="color-swatch-row">
                ${[['#ff6b6b','Salmon'],['#f97316','Orange'],['#f59e0b','Gold'],['#10b981','Wasabi'],['#3b82f6','Ocean'],['#8b5cf6','Purple'],['#ec4899','Pink']].map(([color, name]) => `
                  <div class="color-swatch ${settings.appearance?.accentColor === color ? 'selected' : ''}" style="background:${color}" title="${name}" onclick="SettingsModule.setAccent('${color}')"></div>
                `).join('')}
                <input type="color" id="stCustomColor" value="${settings.appearance?.accentColor || '#ff6b6b'}" onchange="SettingsModule.setAccent(this.value)" title="Custom color" style="width:28px;height:28px;border-radius:50%;border:none;cursor:pointer;padding:0">
              </div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Compact Sidebar</div></div>
            <div class="settings-row-control">
              <label class="toggle-switch">
                <input type="checkbox" id="stCompact" ${settings.appearance?.compactSidebar ? 'checked' : ''} onchange="SettingsModule.toggleCompact(this.checked)">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Storage -->
      <div class="card mb-6">
        <div class="card-header"><div class="card-title">💾 Data Storage</div></div>
        <div class="card-body">
          <div class="storage-mode-grid mb-4">
            <div class="storage-mode-card ${storageInfo.mode === 'auto-file' ? 'selected' : ''}" onclick="SettingsModule.selectMode('auto-file')">
              <div class="storage-mode-icon">📁</div>
              <div class="storage-mode-title">Auto File Save</div>
              <div class="storage-mode-desc">Saves directly to /data/ JSON files via File System API (Recommended)</div>
            </div>
            <div class="storage-mode-card ${storageInfo.mode === 'manual' ? 'selected' : ''}" onclick="SettingsModule.selectMode('manual')">
              <div class="storage-mode-icon">💾</div>
              <div class="storage-mode-title">Manual Export</div>
              <div class="storage-mode-desc">Save data manually by exporting JSON files when you want</div>
            </div>
            <div class="storage-mode-card ${storageInfo.mode === 'localStorage' ? 'selected' : ''}" onclick="SettingsModule.selectMode('localStorage')">
              <div class="storage-mode-icon">🌐</div>
              <div class="storage-mode-title">Browser Storage</div>
              <div class="storage-mode-desc">Fallback — stores in browser. Data stays if browser cache not cleared</div>
            </div>
          </div>

          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-label">Folder Connection</div>
              <div class="settings-row-desc">${storageInfo.folderConnected ? '✅ Connected to /data/ folder' : '⚠️ No folder connected yet'}</div>
            </div>
            <div class="settings-row-control">
              <button class="btn btn-secondary btn-sm" onclick="SettingsModule.connectFolder()">📁 ${storageInfo.folderConnected ? 'Re-connect' : 'Connect Folder'}</button>
            </div>
          </div>

          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-label">Storage Usage</div>
              <div class="settings-row-desc">Browser localStorage: ~${storageInfo.lsSizeKB} KB used</div>
            </div>
            <div class="settings-row-control">
              <button class="btn btn-secondary btn-sm" onclick="Storage.exportAll()">📤 Export All Data</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Backups -->
      <div class="card mb-6">
        <div class="card-header"><div class="card-title">📦 Backups</div></div>
        <div class="card-body">
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-label">Create Manual Backup</div>
              <div class="settings-row-desc">Saves a timestamped backup of all data</div>
            </div>
            <div class="settings-row-control">
              <button class="btn btn-secondary btn-sm" onclick="Storage.createBackup(false)">📦 Backup Now</button>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-label">Auto-Backup Interval</div>
              <div class="settings-row-desc">Automatic backup frequency (hours)</div>
            </div>
            <div class="settings-row-control">
              <select id="stBackupInt" class="form-control" style="width:120px" onchange="SettingsModule.saveBackupInterval()">
                ${[2,6,12,24].map(h => `<option value="${h}" ${(getData().storage?.autoBackupIntervalHours || 12) === h ? 'selected' : ''}>${h}h</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info">
              <div class="settings-row-label">Import / Restore from Backup</div>
              <div class="settings-row-desc">Load a previously saved backup file</div>
            </div>
            <div class="settings-row-control">
              <label class="btn btn-secondary btn-sm" style="cursor:pointer">
                📂 Choose File
                <input type="file" accept=".json" style="display:none" onchange="SettingsModule.importBackup(this)">
              </label>
            </div>
          </div>
          <div class="settings-row" style="border:none">
            <div class="settings-row-info">
              <div class="settings-row-label" style="color:#dc2626">⚠️ Factory Reset</div>
              <div class="settings-row-desc">Clears ALL data from browser storage. Cannot be undone.</div>
            </div>
            <div class="settings-row-control">
              <button class="btn btn-danger btn-sm" onclick="SettingsModule.factoryReset()">🗑️ Reset All Data</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Delivery Zones -->
      <div class="card mb-6">
        <div class="card-header">
          <div class="card-title">🗺️ Delivery Zones</div>
          <button class="btn btn-sm btn-secondary" onclick="SettingsModule.addZone()">+ Add Zone</button>
        </div>
        <div class="card-body-flush">
          <table class="data-table">
            <thead><tr><th>Zone Name</th><th>Delivery Fee</th><th>Estimated Time</th><th></th></tr></thead>
            <tbody id="zonesTableBody"></tbody>
          </table>
        </div>
      </div>

      <!-- Categories -->
      <div class="card">
        <div class="card-header"><div class="card-title">🏷️ Category Management</div></div>
        <div class="card-body">
          <p class="text-muted text-sm mb-4">Manage the category lists used across the app.</p>
          ${['stock','menu','expenses'].map(k => `
            <div class="mb-4">
              <div class="flex justify-between items-center mb-2">
                <div class="font-semibold text-sm" style="text-transform:capitalize">${k} Categories</div>
                <button class="btn btn-sm btn-primary" onclick="SettingsModule.addCategory('${k}')">+ Add Category</button>
              </div>
              <div class="flex gap-2 flex-wrap" id="cats-${k}">
                ${(getData().categories?.[k] || []).map(c => `
                  <span class="badge badge-gray" style="cursor:pointer;gap:8px;padding:6px 12px;font-size:0.8rem" onclick="SettingsModule.editCategory('${k}','${UI.escapeHtml(c)}')">
                    ${UI.escapeHtml(c)} <span style="color:#dc2626;font-weight:900;margin-left:4px" onclick="event.stopPropagation();SettingsModule.removeCategory('${k}','${UI.escapeHtml(c)}')">✕</span>
                  </span>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    renderZones();
  }

  function renderZones() {
    const settings = getData();
    const zones = settings.deliveryZones || [];
    const tbody = document.getElementById('zonesTableBody');
    if (!tbody) return;
    tbody.innerHTML = zones.map(z => `
      <tr>
        <td><input class="form-control" value="${UI.escapeHtml(z.name)}" style="max-width:200px" id="zn-${z.id}"></td>
        <td><input class="form-control" type="number" step="0.5" value="${z.fee}" style="max-width:90px" id="zf-${z.id}"></td>
        <td><input class="form-control" type="number" value="${z.estimatedMin}" style="max-width:90px" id="zt-${z.id}"> min</td>
        <td>
          <div class="flex gap-1">
            <button class="btn btn-sm btn-success" style="padding:4px 8px;font-size:0.75rem;font-weight:700" onclick="SettingsModule.saveZone('${z.id}')">💾 Save</button>
            <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:4px 8px;font-size:0.75rem" onclick="SettingsModule.removeZone('${z.id}')">🗑️ Remove</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  async function saveBusiness() {
    const settings = getData();
    settings.business = settings.business || {};
    settings.business.name = document.getElementById('stBizName').value.trim() || 'MINATO SUSHI';
    settings.business.tagline = document.getElementById('stTagline').value.trim();
    settings.business.owner = document.getElementById('stOwner').value.trim();
    settings.business.currency = document.getElementById('stCurrency').value.trim() || '$';
    settings.business.defaultDeliveryFee = parseFloat(document.getElementById('stDelivFee').value) || 3.5;
    await Storage.set('settings', settings);
    // Update sidebar brand
    const brandEl = document.getElementById('brandName');
    if (brandEl) brandEl.textContent = settings.business.name;
    UI.toast('✅ Business info saved', 'success');
  }

  function toggleDark(on) {
    document.body.classList.toggle('theme-dark', on);
    const settings = getData();
    settings.appearance = settings.appearance || {};
    settings.appearance.theme = on ? 'dark' : 'light';
    Storage.set('settings', settings);
    UI.toast(on ? '🌙 Dark mode on' : '☀️ Light mode on', 'info');
  }

  function setAccent(color) {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    document.documentElement.style.setProperty('--color-salmon', color);
    document.documentElement.style.setProperty('--color-salmon-hover', color);
    document.documentElement.style.setProperty('--color-salmon-subtle', color + '20');
    const settings = getData();
    settings.appearance = settings.appearance || {};
    settings.appearance.accentColor = color;
    Storage.set('settings', settings);
  }

  function toggleCompact(on) {
    const sidebar = document.getElementById('appSidebar');
    if (sidebar) { sidebar.classList.toggle('collapsed', on); }
    const settings = getData();
    settings.appearance = settings.appearance || {};
    settings.appearance.compactSidebar = on;
    Storage.set('settings', settings);
  }

  function selectMode(mode) {
    Storage.setMode(mode);
    UI.toast(`💾 Storage mode set to: ${mode}`, 'info');
    setTimeout(() => render(), 200);
  }

  async function connectFolder() {
    const ok = await Storage.pickFolder();
    if (ok) render();
  }

  async function saveBackupInterval() {
    const val = parseInt(document.getElementById('stBackupInt').value) || 12;
    const settings = getData();
    settings.storage = settings.storage || {};
    settings.storage.autoBackupIntervalHours = val;
    await Storage.set('settings', settings);
    UI.toast(`✅ Auto-backup interval set to ${val}h`, 'success');
  }

  async function importBackup(input) {
    if (!input.files || !input.files[0]) return;
    await Storage.importFromFile(input.files[0]);
  }

  function factoryReset() {
    UI.confirm('This will PERMANENTLY delete ALL data from browser storage. Make a backup first! Are you absolutely sure?', '⚠️ Factory Reset', () => {
      Storage.clearAll();
      UI.toast('🗑️ All data cleared. Reloading...', 'warning');
      setTimeout(() => location.reload(), 1200);
    });
  }

  async function addZone() {
    UI.prompt('New zone name:', 'New Zone', async (name) => {
      if (!name) return;
      const settings = getData();
      settings.deliveryZones = settings.deliveryZones || [];
      settings.deliveryZones.push({ id: UI.genId('ZONE'), name, fee: 3.5, estimatedMin: 30 });
      await Storage.set('settings', settings);
      render();
    });
  }

  async function saveZone(id) {
    const settings = getData();
    const idx = (settings.deliveryZones || []).findIndex(z => z.id === id);
    if (idx < 0) return;
    settings.deliveryZones[idx].name = document.getElementById(`zn-${id}`)?.value || settings.deliveryZones[idx].name;
    settings.deliveryZones[idx].fee = parseFloat(document.getElementById(`zf-${id}`)?.value) || 0;
    settings.deliveryZones[idx].estimatedMin = parseInt(document.getElementById(`zt-${id}`)?.value) || 30;
    await Storage.set('settings', settings);
    UI.toast('✅ Zone saved', 'success');
  }

  async function removeZone(id) {
    UI.confirm('Remove this delivery zone?', 'Remove Zone?', async () => {
      const settings = getData();
      settings.deliveryZones = (settings.deliveryZones || []).filter(z => z.id !== id);
      await Storage.set('settings', settings);
      render();
    });
  }

  async function addCategory(type) {
    UI.prompt(`New ${type} category:`, '', async (name) => {
      if (!name) return;
      const settings = getData();
      settings.categories = settings.categories || {};
      settings.categories[type] = settings.categories[type] || [];
      if (!settings.categories[type].includes(name)) settings.categories[type].push(name);
      await Storage.set('settings', settings);
      render();
    });
  }

  function editCategory(type, name) {
    UI.prompt(`Rename "${name}":`, name, async (newName) => {
      if (!newName || newName === name) return;
      const settings = getData();
      settings.categories = settings.categories || {};
      const arr = settings.categories[type] || [];
      const idx = arr.indexOf(name);
      if (idx >= 0) arr[idx] = newName;
      await Storage.set('settings', settings);
      render();
    });
  }

  async function removeCategory(type, name) {
    const settings = getData();
    settings.categories = settings.categories || {};
    settings.categories[type] = (settings.categories[type] || []).filter(c => c !== name);
    await Storage.set('settings', settings);
    render();
  }

  return {
    render, saveBusiness, toggleDark, setAccent, toggleCompact, selectMode, connectFolder,
    saveBackupInterval, importBackup, factoryReset, addZone, saveZone, removeZone,
    addCategory, editCategory, removeCategory
  };
})();
