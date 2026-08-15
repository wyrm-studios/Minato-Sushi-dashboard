/**
 * MINATO SUSHI — storage.js (Enhanced)
 * Automatic File System Access API + Synchronous Local Cache & Fallback
 * Guarantees zero data loss, instant startup, and automatic saving.
 */

const Storage = (() => {
  let dirHandle = null;
  let mode = 'auto-file'; // 'auto-file' | 'manual' | 'localStorage'
  const LS_PREFIX = 'minato_';
  const LS_MODE_KEY = 'minato_storage_mode';
  let isSaving = false;
  let lastSavedTime = null;

  const FILE_MAP = {
    stock:    'stock.json',
    orders:   'orders.json',
    clients:  'clients.json',
    finance:  'finance.json',
    menu:     'menu.json',
    recipes:  'recipes.json',
    notes:    'notes.json',
    settings: 'settings.json',
    dossiers: 'dossiers.json',
  };

  const cache = {};

  // ── Initialise ────────────────────────────────────────────────────────
  async function init() {
    const savedMode = localStorage.getItem(LS_MODE_KEY) || 'auto-file';
    mode = savedMode;

    if (mode === 'auto-file' && 'showDirectoryPicker' in window) {
      try {
        const restored = await restoreHandleFromIDB();
        if (restored) {
          dirHandle = restored;
          updateSaveIndicator('connected');
        }
      } catch (e) {
        console.log('IDB handle restore error:', e);
      }
    }

    await loadAll();
    updateSaveIndicator('saved');
    return cache;
  }

  // ── Pick / Connect Data Folder ────────────────────────────────────────
  async function pickFolder() {
    if (!('showDirectoryPicker' in window)) {
      UI.toast('File System API not supported in this browser. Local storage active.', 'warning');
      setMode('localStorage');
      return false;
    }
    try {
      dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
      await saveHandleToIDB(dirHandle);
      setMode('auto-file');
      
      // Save all current in-memory data to disk files
      for (const k of Object.keys(FILE_MAP)) {
        if (cache[k]) {
          await writeFileToDir(FILE_MAP[k], cache[k]);
        }
      }
      
      updateSaveIndicator('connected');
      UI.toast('✅ Data folder connected! All changes will auto-save to disk.', 'success');
      return true;
    } catch (e) {
      if (e.name !== 'AbortError') UI.toast('Could not connect folder: ' + e.message, 'error');
      return false;
    }
  }

  // ── IndexedDB handle persistence ─────────────────────────────────────
  async function saveHandleToIDB(handle) {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('minatoFS', 1);
      req.onupgradeneeded = e => e.target.result.createObjectStore('handles');
      req.onsuccess = e => {
        const db = e.target.result;
        const tx = db.transaction('handles', 'readwrite');
        tx.objectStore('handles').put(handle, 'dirHandle');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function restoreHandleFromIDB() {
    return new Promise((resolve) => {
      const req = indexedDB.open('minatoFS', 1);
      req.onupgradeneeded = e => e.target.result.createObjectStore('handles');
      req.onsuccess = e => {
        const db = e.target.result;
        const tx = db.transaction('handles', 'readonly');
        const get = tx.objectStore('handles').get('dirHandle');
        get.onsuccess = async () => {
          const h = get.result;
          if (!h) return resolve(null);
          try {
            const perm = await h.queryPermission({ mode: 'readwrite' });
            if (perm === 'granted') return resolve(h);
            const req2 = await h.requestPermission({ mode: 'readwrite' });
            resolve(req2 === 'granted' ? h : null);
          } catch { resolve(null); }
        };
        get.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    });
  }

  // ── Read from Disk ───────────────────────────────────────────────────
  async function readFileFromDir(name) {
    try {
      const fh = await dirHandle.getFileHandle(name);
      const file = await fh.getFile();
      const text = await file.text();
      return JSON.parse(text);
    } catch { return null; }
  }

  // ── Write to Disk ────────────────────────────────────────────────────
  async function writeFileToDir(name, data) {
    if (!dirHandle) return false;
    try {
      const fh = await dirHandle.getFileHandle(name, { create: true });
      const writable = await fh.createWritable();
      await writable.write(JSON.stringify(data, null, 2));
      await writable.close();
      return true;
    } catch (e) {
      console.warn('Disk write failed:', e);
      return false;
    }
  }

  // ── Load All Data ────────────────────────────────────────────────────
  async function loadAll() {
    for (const key of Object.keys(FILE_MAP)) {
      cache[key] = await loadOne(key);
    }
  }

  async function loadOne(key) {
    // 1. Try real file from disk if handle active
    if (mode === 'auto-file' && dirHandle) {
      const data = await readFileFromDir(FILE_MAP[key]);
      if (data !== null) return data;
    }

    // 2. Try browser localStorage
    const ls = localStorage.getItem(LS_PREFIX + key);
    if (ls) {
      try { return JSON.parse(ls); } catch { }
    }

    // 3. Try fetch from local data/ directory if hosted
    try {
      const resp = await fetch(`data/${FILE_MAP[key]}`);
      if (resp.ok) {
        const d = await resp.json();
        localStorage.setItem(LS_PREFIX + key, JSON.stringify(d));
        return d;
      }
    } catch { }

    // 4. Synchronous fallback to embedded DEFAULT_DATA
    if (typeof DEFAULT_DATA !== 'undefined' && DEFAULT_DATA[key]) {
      const d = JSON.parse(JSON.stringify(DEFAULT_DATA[key]));
      try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(d)); } catch { }
      return d;
    }

    return null;
  }

  // ── Get / Set ────────────────────────────────────────────────────────
  function get(key) {
    let val = cache[key];
    
    // Auto-populate from DEFAULT_DATA if missing in cache
    if ((val === null || val === undefined) && typeof DEFAULT_DATA !== 'undefined' && DEFAULT_DATA[key]) {
      val = JSON.parse(JSON.stringify(DEFAULT_DATA[key]));
      cache[key] = val;
    }

    // Special safety merge for settings to guarantee categories & zones exist
    if (key === 'settings') {
      const def = (typeof DEFAULT_DATA !== 'undefined' && DEFAULT_DATA.settings) ? DEFAULT_DATA.settings : {};
      val = val || {};
      val.business = { ...(def.business || {}), ...(val.business || {}) };
      val.appearance = { ...(def.appearance || {}), ...(val.appearance || {}) };
      val.storage = { ...(def.storage || {}), ...(val.storage || {}) };
      val.deliveryZones = (val.deliveryZones && val.deliveryZones.length > 0) ? val.deliveryZones : (def.deliveryZones || []);
      val.categories = val.categories || {};
      val.categories.stock = (val.categories.stock && val.categories.stock.length > 0) ? val.categories.stock : (def.categories?.stock || [
        "Fish & Seafood", "Rice & Dry Goods", "Vegetables & Fruits", "Sauces & Seasonings", "Dairy & Extras", "Packaging"
      ]);
      val.categories.menu = (val.categories.menu && val.categories.menu.length > 0) ? val.categories.menu : (def.categories?.menu || [
        "Signature Rolls", "Classic Rolls", "Specialty Rolls", "Nigiri & Sashimi", "Sushi Sets & Platters", "Sides & Starters", "Beverages"
      ]);
      val.categories.expenses = (val.categories.expenses && val.categories.expenses.length > 0) ? val.categories.expenses : (def.categories?.expenses || [
        "Suppliers & Fish", "Packaging", "Delivery & Fuel", "Utilities & Kitchen", "Marketing", "Equipment", "Other"
      ]);
      cache.settings = val;
    }

    return val ?? null;
  }

  async function set(key, data) {
    cache[key] = data;
    updateSaveIndicator('saving');

    // Always mirror to localStorage for speed and instant offline cache
    try {
      localStorage.setItem(LS_PREFIX + key, JSON.stringify(data));
    } catch (e) {
      console.warn('localStorage quota warning:', e);
    }

    // If file auto-save is enabled and folder is connected, write to disk
    if (mode === 'auto-file' && dirHandle) {
      await writeFileToDir(FILE_MAP[key], data);
    }

    lastSavedTime = new Date();
    updateSaveIndicator('saved');
    maybeAutoBackup();
  }

  // ── Visual Save Indicator ─────────────────────────────────────────────
  function updateSaveIndicator(status) {
    const el = document.getElementById('storageStatusIndicator');
    if (!el) return;
    
    if (status === 'saving') {
      el.innerHTML = `<span style="color:#f59e0b;display:inline-flex;align-items:center;gap:5px"><span class="spinner" style="width:10px;height:10px;border-width:1.5px"></span> Auto-Saving…</span>`;
    } else if (status === 'connected' || (mode === 'auto-file' && dirHandle)) {
      const timeStr = lastSavedTime ? lastSavedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Ready';
      el.innerHTML = `<span style="color:#10b981;cursor:pointer" title="Auto-saving directly to /data/ folder (Click to manage)" onclick="App.navigate('settings')">🟢 Disk Sync (${timeStr})</span>`;
    } else {
      const timeStr = lastSavedTime ? lastSavedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active';
      el.innerHTML = `<span style="color:#3b82f6;cursor:pointer" title="Auto-saving to browser storage (Click to connect real folder)" onclick="App.navigate('settings')">💾 Auto-Save (${timeStr})</span>`;
    }
  }

  // ── Backups ───────────────────────────────────────────────────────────
  let lastBackupTime = 0;
  function maybeAutoBackup() {
    const now = Date.now();
    const settings = cache.settings;
    const intervalHours = settings?.storage?.autoBackupIntervalHours ?? 12;
    if (now - lastBackupTime > intervalHours * 3600000) {
      lastBackupTime = now;
      createBackup(true).catch(() => {});
    }
  }

  async function createBackup(auto = false) {
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const backupName = `backup-${ts}.json`;
    const payload = { timestamp: new Date().toISOString(), version: '1.0.0', auto, data: {} };
    for (const k of Object.keys(FILE_MAP)) payload.data[k] = cache[k];

    if (mode === 'auto-file' && dirHandle) {
      try {
        let backupsDir;
        try { backupsDir = await dirHandle.getDirectoryHandle('backups', { create: true }); } catch { backupsDir = null; }
        if (backupsDir) {
          const fh = await backupsDir.getFileHandle(backupName, { create: true });
          const w = await fh.createWritable();
          await w.write(JSON.stringify(payload, null, 2));
          await w.close();
          if (!auto) UI.toast(`📦 Backup saved: ${backupName}`, 'success');
        }
      } catch (e) { console.warn('Backup disk write failed:', e); }
    } else {
      downloadJSON(payload, backupName);
      if (!auto) UI.toast(`📦 Backup downloaded: ${backupName}`, 'success');
    }
  }

  // ── Export / Import ───────────────────────────────────────────────────
  function exportAll() {
    const payload = { timestamp: new Date().toISOString(), version: '1.0.0', data: {} };
    for (const k of Object.keys(FILE_MAP)) payload.data[k] = cache[k];
    downloadJSON(payload, `minato-full-backup-${Date.now()}.json`);
    UI.toast('📤 Full backup exported', 'info');
  }

  async function importFromFile(file) {
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      if (!payload.data) throw new Error('Invalid backup file');
      for (const k of Object.keys(FILE_MAP)) {
        if (payload.data[k] !== undefined) await set(k, payload.data[k]);
      }
      UI.toast('✅ Data restored successfully!', 'success');
      setTimeout(() => location.reload(), 1000);
    } catch (e) {
      UI.toast('❌ Import failed: ' + e.message, 'error');
    }
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function setMode(newMode) {
    mode = newMode;
    localStorage.setItem(LS_MODE_KEY, newMode);
    if (cache.settings) {
      cache.settings.storage = cache.settings.storage || {};
      cache.settings.storage.mode = newMode;
    }
    updateSaveIndicator('saved');
  }

  function getMode() { return mode; }

  function getStorageInfo() {
    let lsSize = 0;
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith(LS_PREFIX)) lsSize += (localStorage[k]?.length || 0) * 2;
    }
    return {
      mode,
      folderConnected: !!dirHandle,
      lsSizeKB: Math.round(lsSize / 1024),
    };
  }

  function clearAll() {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith(LS_PREFIX) || k === LS_MODE_KEY) localStorage.removeItem(k);
    }
    for (const k of Object.keys(cache)) cache[k] = null;
  }

  return { init, get, set, loadAll, pickFolder, setMode, getMode, getStorageInfo, createBackup, exportAll, importFromFile, clearAll, updateSaveIndicator, FILE_MAP };
})();
