╔══════════════════════════════════════════════════════════╗
║           🍣  MINATO SUSHI — DASHBOARD  🥢               ║
║       All-in-one sushi restaurant management system      ║
╚══════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  QUICK START (EASIEST WAY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ➤ Double-click  index.html  — that's it!

  Open with Chrome or Microsoft Edge for the best experience.
  (Firefox and Safari work but may not support auto file-saving.)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  OPTIONAL — LOCAL SERVER LAUNCHER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  If Chrome/Edge blocks local file access, use the launcher:

  Windows:       Double-click  start.bat
  Mac / Linux:   Open Terminal → run:  bash start.sh

  This starts a mini local server (requires Python or Node.js)
  and opens the dashboard automatically in your browser.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FIRST LAUNCH — STORAGE SETUP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  On first launch, you will be asked to choose a storage mode:

  (A) Auto File Save ← Recommended
      Chrome/Edge will ask permission to access the /data/ folder.
      Click "Allow" to enable automatic saving to JSON files.
      After that, every change is saved instantly — no button needed.

  (B) Browser Storage
      Data is saved in your browser's localStorage.
      Works everywhere, but data may be lost if you clear the browser cache.

  You can change the storage mode at any time in ⚙️ Settings.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  PROJECT FILE STRUCTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  minato-dashboard/
  ├── index.html          ← Open this to start the app
  ├── start.bat           ← Windows local server launcher
  ├── start.sh            ← Mac/Linux local server launcher
  ├── README.txt          ← This file
  │
  ├── css/
  │   ├── theme.css       ← Japanese color palette & dark mode
  │   ├── style.css       ← Main layout & component styles
  │   └── print.css       ← Receipt printing styles
  │
  ├── js/
  │   ├── app.js          ← Main app orchestrator & home dashboard
  │   ├── storage.js      ← File system API & localStorage handler
  │   ├── ui.js           ← Toasts, modals, search, notifications
  │   ├── charts.js       ← Canvas sparklines & bar charts
  │   ├── stock.js        ← Inventory management
  │   ├── orders.js       ← Order pipeline & receipts
  │   ├── clients.js      ← Client CRM
  │   ├── finance.js      ← Income, expenses & budget goals
  │   ├── menu.js         ← Menu catalog & recipe BOM
  │   ├── reports.js      ← Statistics & CSV export
  │   ├── notes.js        ← Sticky note board
  │   └── settings.js     ← All configuration options
  │
  ├── data/               ← Your live data (JSON files)
  │   ├── stock.json
  │   ├── orders.json
  │   ├── clients.json
  │   ├── finance.json
  │   ├── menu.json
  │   ├── recipes.json
  │   ├── notes.json
  │   ├── settings.json
  │   └── backups/        ← Auto-timestamped backups
  │
  └── assets/
      └── logo.svg        ← Minato Sushi logo (torii + salmon)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  MODULES AT A GLANCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🏠  Home           — KPI cards, delivery list, alerts, quick actions
  📦  Stock          — Ingredients, thresholds, expiry alerts, restocks
  📖  Menu/Recipes   — Menu items, BOM cost calculator, margin tracking
  📜  Orders         — Order pipeline, receipts, thermal & A4 printing
  👥  Clients        — CRM, VIP tags, order history, preferences
  💰  Finance        — Income/expense log, budget goals, profit charts
  📊  Reports        — Top sellers, peak hours, AOV, CSV export
  📌  Notes          — Sticky board, pinnable notes, color-coded
  ⚙️  Settings       — Rename everything, storage mode, backup, colors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  TIPS & TRICKS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  • Use Chrome or Edge — they support the File System Access API
    which lets the app save directly to /data/*.json files.

  • Backup often: ⚙️ Settings → Backup Now, or use the
    "📦 Backup" button in the sidebar footer.

  • Everything is editable: click any field, label, or category
    name to rename it inline.

  • When you deliver an order (advance to DELIVERED status),
    ingredients are automatically deducted from your stock.

  • Stock warnings appear before you confirm an order if
    ingredients are insufficient.

  • Use the 🔍 Global Search in the topbar to find anything
    across orders, clients, stock, menu, and notes.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  BROWSER COMPATIBILITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ✅ Chrome 86+    — Full support, auto file save recommended
  ✅ Edge 86+      — Full support, auto file save recommended
  ⚠️  Firefox      — Works, but no File System API (use localStorage)
  ⚠️  Safari       — Works, but no File System API (use localStorage)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ENJOY YOUR SUSHI BUSINESS! 🍣🥢🍱
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
