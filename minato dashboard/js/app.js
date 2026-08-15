/**
 * MINATO SUSHI — app.js
 * Main application orchestrator: routing, home dashboard, sidebar, init
 */

const App = (() => {
  let currentModule = 'home';
  let breadcrumbs = ['MINATO SUSHI'];

  // ── Navigation ─────────────────────────────────────────────────────────
  function navigate(module, itemId = null) {
    currentModule = module;
    updateSidebarActive(module);
    updateBreadcrumbs(module);
    renderModule(module, itemId);
  }

  function renderModule(module, itemId) {
    const content = document.getElementById('moduleContent');
    if (content) {
      content.classList.remove('anim-slideup');
      void content.offsetWidth; // reflow
      content.classList.add('anim-slideup');
    }

    switch (module) {
      case 'home':       renderHome(); break;
      case 'roadmap':    RoadmapModule.render(); break;
      case 'dossier':    DossierModule.render(); break;
      case 'stock':      StockModule.render(); break;
      case 'orders':     OrdersModule.render(); if (itemId) setTimeout(() => OrdersModule.openDetail(itemId), 100); break;
      case 'clients':    ClientsModule.render(); if (itemId) setTimeout(() => ClientsModule.openDetail(itemId), 100); break;
      case 'finance':    FinanceModule.render(); break;
      case 'menu':       MenuModule.render(); break;
      case 'recipes':    MenuModule.render(); break;
      case 'reports':    ReportsModule.render(); break;
      case 'notes':      NotesModule.render(); break;
      case 'settings':   SettingsModule.render(); break;
      default:           renderHome();
    }
  }

  function updateSidebarActive(module) {
    document.querySelectorAll('.sidebar-item[data-module]').forEach(el => {
      el.classList.toggle('active', el.dataset.module === module);
    });
  }

  function updateBreadcrumbs(module) {
    const map = {
      home: ['MINATO SUSHI'],
      roadmap: ['MINATO SUSHI', 'Master Roadmap & Guide'],
      dossier: ['MINATO SUSHI', 'Filing Cabinet (Dossiers)'],
      stock: ['MINATO SUSHI', 'Stock Management'],
      orders: ['MINATO SUSHI', 'Orders'],
      clients: ['MINATO SUSHI', 'Clients'],
      finance: ['MINATO SUSHI', 'Finance & Budget'],
      menu: ['MINATO SUSHI', 'Menu & Recipes', 'Sushi Items'],
      recipes: ['MINATO SUSHI', 'Menu & Recipes', 'Recipes (BOM)'],
      reports: ['MINATO SUSHI', 'Reports & Stats'],
      notes: ['MINATO SUSHI', 'Notes & Docs'],
      settings: ['MINATO SUSHI', 'Settings'],
    };
    breadcrumbs = map[module] || ['MINATO SUSHI'];
    const el = document.getElementById('breadcrumbs');
    if (el) {
      el.innerHTML = breadcrumbs.map((b, i) =>
        i < breadcrumbs.length - 1
          ? `<span class="breadcrumb-item" onclick="App.navigate('${['home','stock','orders','clients','finance','menu','reports','notes','settings'][i] || 'home'}')">${b}</span><span class="breadcrumb-sep">›</span>`
          : `<span class="breadcrumb-current">${b}</span>`
      ).join('');
    }
  }

  // ── Home Dashboard ────────────────────────────────────────────────────
  function renderHome() {
    const container = document.getElementById('moduleContent');
    const settings = Storage.get('settings') || {};
    const orders = Storage.get('orders') || [];
    const stock = Storage.get('stock') || [];
    const finance = Storage.get('finance') || { transactions: [] };
    const today = UI.today();
    const thisMonth = today.slice(0, 7);

    // KPIs
    const todayOrders = orders.filter(o => o.createdAt?.startsWith(today));
    const inProgress = orders.filter(o => ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(o.status));
    const todayIncome = (finance.transactions || []).filter(t => t.date === today && t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const monthIncome = (finance.transactions || []).filter(t => t.date?.startsWith(thisMonth) && t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const monthExpenses = (finance.transactions || []).filter(t => t.date?.startsWith(thisMonth) && t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
    const monthProfit = monthIncome - monthExpenses;

    const lowStockItems = stock.filter(i => {
      const qty = i.quantity ?? 0;
      return qty <= 0 || qty <= (i.minThreshold ?? 0);
    });

    const expiryItems = stock.filter(i => {
      if (!i.expiryDate) return false;
      return new Date(i.expiryDate) <= new Date(Date.now() + 3 * 86400000);
    });

    // Top selling items
    const delivered = orders.filter(o => o.status === 'DELIVERED');
    const itemCounts = {};
    delivered.forEach(o => (o.items || []).forEach(i => { itemCounts[i.name] = (itemCounts[i.name] || 0) + i.quantity; }));
    const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

    container.innerHTML = `
      <!-- Chef Header / Hero -->
      <div class="flex items-center justify-between mb-4" style="flex-wrap:wrap;gap:12px">
        <div class="flex items-center gap-4">
          <img src="assets/logo-mark.png" alt="Minato" style="width:56px;height:56px;object-fit:contain;border-radius:50%;background:rgba(255,255,255,0.05);padding:4px;box-shadow:0 4px 16px rgba(0,0,0,0.25)">
          <div>
            <img src="assets/logo-wordmark.png" alt="MINATO SUSHI" class="dash-hero-wordmark">
            <div class="page-subtitle">${new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · Kitchen Ready</div>
          </div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-sm btn-secondary" onclick="App.navigate('roadmap')">🗺️ System Roadmap</button>
          <button class="btn btn-sm btn-primary" onclick="OrdersModule.openNewOrder()">⚡ + 1-Click New Order</button>
        </div>
      </div>

      <!-- Chef's Super-Easy Daily Flow Stepper Banner -->
      <div class="card mb-6" style="background:var(--bg-card);border:1px solid var(--border-light);position:relative;overflow:hidden">
        <div style="position:absolute;bottom:0;right:0;width:200px;height:100%;background:url('assets/texture.png') no-repeat bottom right;background-size:180px auto;opacity:0.07;pointer-events:none"></div>
        <div class="card-body" style="padding:14px 20px">
          <div class="flex items-center justify-between mb-3" style="flex-wrap:wrap;gap:8px">
            <span style="font-size:0.75rem;font-weight:800;letter-spacing:1px;color:var(--color-salmon);text-transform:uppercase">🥢 Chef's 1-Click Daily Workflow</span>
            <span class="text-xs text-muted" style="cursor:pointer" onclick="App.navigate('roadmap')">Click any step to jump ➜</span>
          </div>
          <div class="flex items-center justify-between" style="gap:8px;overflow-x:auto;padding-bottom:4px">
            <button class="btn btn-sm btn-secondary" style="flex:1;min-width:140px;justify-content:flex-start" onclick="App.navigate('stock')">
              <span>1. 📦 Stock Check</span>
              ${lowStockItems.length > 0 ? `<span class="badge badge-red" style="margin-left:auto">${lowStockItems.length}</span>` : `<span class="badge badge-wasabi" style="margin-left:auto">OK</span>`}
            </button>
            <span class="text-muted text-xs">➜</span>
            <button class="btn btn-sm btn-secondary" style="flex:1;min-width:140px;justify-content:flex-start" onclick="App.navigate('menu')">
              <span>2. 🍣 Rolls & BOM</span>
              <span class="text-muted text-xs" style="margin-left:auto">Menu</span>
            </button>
            <span class="text-muted text-xs">➜</span>
            <button class="btn btn-sm btn-primary" style="flex:1.2;min-width:160px;justify-content:flex-start" onclick="OrdersModule.openNewOrder()">
              <span>3. 📜 + Take Order</span>
              <span class="badge badge-gold" style="margin-left:auto">${inProgress.length} live</span>
            </button>
            <span class="text-muted text-xs">➜</span>
            <button class="btn btn-sm btn-secondary" style="flex:1;min-width:140px;justify-content:flex-start" onclick="App.navigate('orders')">
              <span>4. 🛵 Dispatch</span>
              <span class="text-muted text-xs" style="margin-left:auto">Slips</span>
            </button>
            <span class="text-muted text-xs">➜</span>
            <button class="btn btn-sm btn-secondary" style="flex:1;min-width:140px;justify-content:flex-start" onclick="App.navigate('finance')">
              <span>5. 💰 Day Profit</span>
              <span style="color:var(--color-wasabi);font-weight:800;margin-left:auto">${UI.formatCurrency(todayIncome, settings)}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid mb-6">
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-wasabi-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-wasabi-subtle)">💵</div>
            <div class="kpi-trend up">↑ Today</div>
          </div>
          <div class="kpi-value">${UI.formatCurrency(todayIncome, settings)}</div>
          <div class="kpi-label">Today's Income</div>
          <canvas class="kpi-sparkline" id="kpi1" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-salmon-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-salmon-subtle)">📜</div>
            <div class="kpi-trend ${todayOrders.length > 0 ? 'up' : 'down'}">${todayOrders.length}</div>
          </div>
          <div class="kpi-value">${todayOrders.length}</div>
          <div class="kpi-label">Today's Orders</div>
          <canvas class="kpi-sparkline" id="kpi2" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:linear-gradient(135deg,#60a5fa,#2563eb)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-blue-subtle)">🛵</div>
            ${inProgress.length > 0 ? `<div class="kpi-trend up">🔴 Live</div>` : ''}
          </div>
          <div class="kpi-value">${inProgress.length}</div>
          <div class="kpi-label">In Progress</div>
          <canvas class="kpi-sparkline" id="kpi3" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:linear-gradient(135deg,#ea580c,#dc2626)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:rgba(220,38,38,0.12)">⚠️</div>
            ${lowStockItems.length > 0 ? `<div class="kpi-trend down">⚠️</div>` : ''}
          </div>
          <div class="kpi-value" style="color:${lowStockItems.length > 0 ? '#dc2626' : 'var(--text-main)'}">${lowStockItems.length}</div>
          <div class="kpi-label">Low Stock Items</div>
          <canvas class="kpi-sparkline" id="kpi4" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-gold-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-gold-subtle)">📊</div>
            <div class="kpi-trend ${monthProfit >= 0 ? 'up' : 'down'}">${monthProfit >= 0 ? '↑' : '↓'}</div>
          </div>
          <div class="kpi-value" style="color:${monthProfit >= 0 ? 'var(--color-wasabi)' : '#dc2626'}">${UI.formatCurrency(monthProfit, settings)}</div>
          <div class="kpi-label">Month Profit</div>
          <canvas class="kpi-sparkline" id="kpi5" width="200" height="48"></canvas>
        </div>
      </div>

      <!-- Main System Hubs Grid -->
      <div class="grid-2 mb-6">
        <!-- 📦 STOCK SYSTEM RESULTS -->
        <div class="card" style="border-top:3px solid var(--color-salmon)">
          <div class="card-header flex justify-between items-center">
            <div class="card-title flex items-center gap-2">
              <span>📦</span>
              <span>Stock System Overview</span>
              <span class="badge ${lowStockItems.length > 0 ? 'badge-red' : 'badge-wasabi'}" style="font-size:0.7rem">
                ${lowStockItems.length > 0 ? `${lowStockItems.length} Low` : 'All Good'}
              </span>
            </div>
            <div class="flex gap-1">
              <button class="btn btn-sm btn-primary" onclick="App.navigate('stock');setTimeout(()=>StockModule.openAddModal(),150)">+ Add Item</button>
              <button class="btn btn-sm btn-secondary" onclick="App.navigate('stock')">Manage Stock →</button>
            </div>
          </div>
          <div class="card-body">
            <div class="grid-3 mb-3" style="background:var(--bg-card-subtle);padding:10px 14px;border-radius:var(--radius-sm);text-align:center">
              <div><div class="text-xs text-muted">Total Items</div><strong style="font-size:1.1rem">${stock.length}</strong></div>
              <div><div class="text-xs text-muted">In Stock</div><strong style="font-size:1.1rem;color:var(--color-wasabi)">${stock.filter(i => (i.quantity ?? 0) > (i.minThreshold ?? 0)).length}</strong></div>
              <div><div class="text-xs text-muted">Low / Out</div><strong style="font-size:1.1rem;color:${lowStockItems.length > 0 ? '#dc2626' : 'var(--text-main)'}">${lowStockItems.length}</strong></div>
            </div>
            <div class="text-xs font-bold text-muted uppercase mb-2">Live Stock Items:</div>
            <div style="max-height:220px;overflow-y:auto;padding-right:4px">
              ${stock.slice(0, 6).map(i => {
                const isLow = (i.quantity ?? 0) <= (i.minThreshold ?? 0);
                return `
                  <div class="flex justify-between items-center py-2" style="border-bottom:1px solid var(--border-light)">
                    <div>
                      <strong class="text-sm">${UI.escapeHtml(i.name)}</strong>
                      <div class="text-xs text-muted">${i.category} · Min: ${i.minThreshold} ${i.unit}</div>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge ${isLow ? 'badge-red' : 'badge-wasabi'}">${i.quantity} ${i.unit}</span>
                      <button class="btn btn-sm btn-secondary" style="padding:2px 8px;font-size:0.7rem" onclick="StockModule.openRestock('${i.id}')">+ Restock</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- 📜 ORDERS SYSTEM RESULTS -->
        <div class="card" style="border-top:3px solid var(--color-blue)">
          <div class="card-header flex justify-between items-center">
            <div class="card-title flex items-center gap-2">
              <span>📜</span>
              <span>Orders System Overview</span>
              <span class="badge badge-gold" style="font-size:0.7rem">${inProgress.length} In Progress</span>
            </div>
            <div class="flex gap-1">
              <button class="btn btn-sm btn-primary" onclick="OrdersModule.openNewOrder()">⚡ + New Order</button>
              <button class="btn btn-sm btn-secondary" onclick="App.navigate('orders')">Manage Orders →</button>
            </div>
          </div>
          <div class="card-body">
            <div class="grid-3 mb-3" style="background:var(--bg-card-subtle);padding:10px 14px;border-radius:var(--radius-sm);text-align:center">
              <div><div class="text-xs text-muted">Today's Orders</div><strong style="font-size:1.1rem">${todayOrders.length}</strong></div>
              <div><div class="text-xs text-muted">In Kitchen / Transit</div><strong style="font-size:1.1rem;color:var(--color-gold)">${inProgress.length}</strong></div>
              <div><div class="text-xs text-muted">Delivered</div><strong style="font-size:1.1rem;color:var(--color-wasabi)">${orders.filter(o => o.status === 'DELIVERED').length}</strong></div>
            </div>
            <div class="text-xs font-bold text-muted uppercase mb-2">Live Kitchen & Delivery Pipeline:</div>
            <div style="max-height:220px;overflow-y:auto;padding-right:4px">
              ${inProgress.length > 0 ? inProgress.map(o => {
                const nextAction = o.status === 'PENDING' ? { label: '🔪 Start Prep', color: 'btn-primary' }
                                 : o.status === 'PREPARING' ? { label: '🛵 Send Scooter', color: 'btn-warning' }
                                 : { label: '✅ Delivered & Paid', color: 'btn-success' };
                return `
                  <div class="kitchen-live-card" style="padding:10px 12px;margin-bottom:8px">
                    <div style="min-width:0;flex:1">
                      <div class="font-bold text-sm truncate">${UI.escapeHtml(o.clientName)} <span class="badge ${UI.getStatusBadgeClass(o.status)}" style="font-size:0.65rem">${UI.getStatusLabel(o.status)}</span></div>
                      <div class="text-xs text-muted truncate">📍 ${UI.escapeHtml(o.deliveryAddress || 'Store Pickup')} · <strong>${UI.formatCurrency(o.total, settings)}</strong></div>
                    </div>
                    <div class="flex items-center gap-1" style="flex-shrink:0">
                      <button class="btn btn-sm btn-secondary" style="padding:3px 6px;font-size:0.75rem" onclick="OrdersModule.printReceipt('${o.id}')" title="Print Slip">🖨️</button>
                      <button class="btn btn-sm ${nextAction.color}" style="font-size:0.75rem;padding:4px 8px;font-weight:800" onclick="OrdersModule.advanceStatus('${o.id}')">${nextAction.label}</button>
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="empty-state" style="padding:20px">
                  <div class="empty-state-icon">🍣</div>
                  <div class="text-muted text-xs">No active orders. Click "+ New Order" to start!</div>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>

      <!-- 💰 FINANCE & PROFIT SYSTEM RESULTS -->
      <div class="card mb-6" style="border-top:3px solid var(--color-wasabi)">
        <div class="card-header flex justify-between items-center">
          <div class="card-title flex items-center gap-2">
            <span>💰</span>
            <span>Finance & Profit System Overview</span>
            <span class="badge badge-wasabi" style="font-size:0.7rem">Net Profit: ${UI.formatCurrency(monthProfit, settings)}</span>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-sm btn-ghost" onclick="FinanceModule.addExpense()">+ Expense</button>
            <button class="btn btn-sm btn-primary" onclick="FinanceModule.addIncome()">+ Income</button>
            <button class="btn btn-sm btn-secondary" onclick="App.navigate('finance')">Manage Finance →</button>
          </div>
        </div>
        <div class="card-body">
          <div class="grid-2-1">
            <div>
              <div class="chart-container" style="height:180px"><canvas id="homeBarChart"></canvas></div>
            </div>
            <div>
              <div class="text-xs font-bold text-muted uppercase mb-2">Recent Transactions:</div>
              <div style="max-height:170px;overflow-y:auto;padding-right:4px">
                ${(finance.transactions || []).slice(0, 5).map(t => `
                  <div class="flex justify-between items-center py-2" style="border-bottom:1px solid var(--border-light);font-size:0.8rem">
                    <div>
                      <div class="font-semibold truncate" style="max-width:180px">${UI.escapeHtml(t.description || t.category)}</div>
                      <div class="text-xs text-muted">${t.date} · ${t.category}</div>
                    </div>
                    <strong style="color:${t.type === 'INCOME' ? 'var(--color-wasabi)' : 'var(--color-salmon)'}">
                      ${t.type === 'INCOME' ? '+' : '−'}${UI.formatCurrency(t.amount, settings)}
                    </strong>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
        <!-- Alert Feed -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🚨 Alerts & Warnings</div>
            <button class="btn btn-sm btn-secondary" onclick="App.navigate('stock')">View Stock →</button>
          </div>
          <div class="card-body">
            ${lowStockItems.slice(0, 4).map(i => `
              <div class="alert-item ${i.quantity <= 0 ? 'alert-danger' : 'alert-warning'}">
                <div class="alert-item-icon">${i.quantity <= 0 ? '❌' : '⚠️'}</div>
                <div>
                  <div class="alert-item-text">${UI.escapeHtml(i.name)}</div>
                  <div class="alert-item-sub">${i.quantity} ${i.unit} remaining · min: ${i.minThreshold}</div>
                </div>
              </div>
            `).join('')}
            ${expiryItems.slice(0, 2).map(i => `
              <div class="alert-item alert-warning">
                <div class="alert-item-icon">⏰</div>
                <div>
                  <div class="alert-item-text">Expiry: ${UI.escapeHtml(i.name)}</div>
                  <div class="alert-item-sub">Expires: ${i.expiryDate}</div>
                </div>
              </div>
            `).join('')}
            ${lowStockItems.length === 0 && expiryItems.length === 0 ? `<div class="empty-state" style="padding:20px"><div class="empty-state-icon">✅</div><div class="text-muted text-sm">All stock looks good!</div></div>` : ''}
          </div>
        </div>

        <!-- Top Sellers -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🏆 Top Sellers</div>
            <button class="btn btn-sm btn-secondary" onclick="App.navigate('reports')">Full Report →</button>
          </div>
          <div class="card-body">
            ${topItems.length > 0 ? topItems.map(([name, qty], i) => `
              <div class="flex items-center gap-3 mb-3">
                <div style="width:28px;height:28px;border-radius:50%;background:var(--color-salmon-gradient);color:white;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;flex-shrink:0">${i + 1}</div>
                <div style="flex:1;min-width:0">
                  <div class="font-semibold text-sm truncate">${UI.escapeHtml(name.split('(')[0].trim())}</div>
                  <div class="progress-bar-track" style="height:6px;margin-top:5px"><div class="progress-bar-fill progress-salmon" style="width:${Math.round(qty / (topItems[0][1] || 1) * 100)}%"></div></div>
                </div>
                <div class="badge badge-salmon">${qty}x</div>
              </div>
            `).join('') : `<div class="empty-state" style="padding:20px"><div class="empty-state-icon">🍣</div><div class="text-muted text-sm">No orders yet!</div></div>`}
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card">
        <div class="card-header"><div class="card-title">⚡ Quick Actions</div></div>
        <div class="card-body">
          <div class="quick-actions-grid">
            <div class="quick-action-btn" onclick="OrdersModule.openNewOrder()"><div class="quick-action-icon">📜</div><div class="quick-action-label">New Order</div></div>
            <div class="quick-action-btn" onclick="App.navigate('stock');setTimeout(()=>StockModule.openAddModal(),300)"><div class="quick-action-icon">📦</div><div class="quick-action-label">Restock Item</div></div>
            <div class="quick-action-btn" onclick="App.navigate('clients');setTimeout(()=>ClientsModule.openAddModal(),300)"><div class="quick-action-icon">👤</div><div class="quick-action-label">New Client</div></div>
            <div class="quick-action-btn" onclick="App.navigate('notes');setTimeout(()=>NotesModule.openAdd(),300)"><div class="quick-action-icon">📌</div><div class="quick-action-label">New Note</div></div>
            <div class="quick-action-btn" onclick="App.navigate('finance');setTimeout(()=>FinanceModule.addIncome(),300)"><div class="quick-action-icon">💵</div><div class="quick-action-label">Record Income</div></div>
            <div class="quick-action-btn" onclick="Storage.createBackup(false)"><div class="quick-action-icon">📦</div><div class="quick-action-label">Backup Data</div></div>
          </div>
        </div>
      </div>
    `;

    // Draw sparklines + bar chart
    setTimeout(() => {
      const txns = (Storage.get('finance') || {}).transactions || [];
      const last7inc = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
        return txns.filter(t => t.date === d && t.type === 'INCOME').reduce((s, t) => s + t.amount, 0) + Math.random() * 50;
      });

      const spks = [
        ['kpi1', '#10b981', '#059669'], ['kpi2', '#ff6b6b', '#e84855'],
        ['kpi3', '#3b82f6', '#1d4ed8'], ['kpi4', '#ea580c', '#dc2626'],
        ['kpi5', '#f59e0b', '#d97706']
      ];
      spks.forEach(([id, c1, c2]) => {
        const c = document.getElementById(id);
        if (c) Charts.drawSparkline(c, Charts.generateDemoData(14, 100, 60), c1, c2, c1);
      });

      // Bar chart
      const labels = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 86400000);
        return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
      });
      const hbc = document.getElementById('homeBarChart');
      if (hbc) Charts.drawBarChart(hbc, labels, [{ label: 'Revenue', data: last7inc, colorTop: '#ff7657', colorBot: '#e84855' }]);
    }, 60);
  }

  // ── Init ──────────────────────────────────────────────────────────────
  async function init() {
    // Load data first
    await Storage.init();

    // Set appearance
    const settings = Storage.get('settings') || {};
    const appearance = settings.appearance || {};
    if (appearance.theme === 'dark') {
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-light');
    } else {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
    }
    if (appearance.accentColor) {
      document.documentElement.style.setProperty('--color-salmon', appearance.accentColor);
      document.documentElement.style.setProperty('--color-salmon-hover', appearance.accentColor);
      document.documentElement.style.setProperty('--color-salmon-subtle', appearance.accentColor + '20');
    }

    // Update brand name
    const brandEl = document.getElementById('brandName');
    if (brandEl && brandEl.tagName !== 'IMG') {
      brandEl.textContent = settings.business?.name || 'MINATO SUSHI';
    }

    const ownerEl = document.getElementById('profileName');
    if (ownerEl) ownerEl.textContent = settings.business?.owner?.split(' ')[0] || 'Chef';

    // Compact sidebar
    if (appearance.compactSidebar) {
      const sidebar = document.getElementById('appSidebar');
      if (sidebar) sidebar.classList.add('collapsed');
    }

    // Setup global search
    UI.setupGlobalSearch();

    // Build notifications
    UI.buildNotifications();

    // Always navigate to home on boot
    navigate('home');

    // Sidebar tree toggle logic
    document.querySelectorAll('.sidebar-item.has-children').forEach(item => {
      item.addEventListener('click', (e) => {
        const children = item.nextElementSibling;
        if (children && children.classList.contains('sidebar-children')) {
          item.classList.toggle('open');
          children.classList.toggle('open');
        }
      });
    });

    // Sidebar toggle collapse
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const sidebar = document.getElementById('appSidebar');
        if (sidebar) sidebar.classList.toggle('collapsed');
      });
    }

    // Notification panel toggle
    const notifBtn = document.getElementById('notifBtn');
    const notifPanel = document.getElementById('notifPanel');
    if (notifBtn && notifPanel) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('open');
        UI.buildNotifications();
      });
      document.addEventListener('click', () => notifPanel.classList.remove('open'));
    }

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      // Don't trigger if user is typing in an input, select, or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      const key = e.key.toUpperCase();
      if (key === 'N') { e.preventDefault(); OrdersModule.openNewOrder(); }
      else if (key === 'R') { e.preventDefault(); App.navigate('roadmap'); }
      else if (key === 'S') { e.preventDefault(); App.navigate('stock'); }
      else if (key === 'O') { e.preventDefault(); App.navigate('orders'); }
      else if (key === 'C') { e.preventDefault(); App.navigate('clients'); }
      else if (key === 'F') { e.preventDefault(); App.navigate('finance'); }
      else if (key === 'M') { e.preventDefault(); App.navigate('menu'); }
      else if (key === 'D') { e.preventDefault(); App.navigate('dossier'); }
      else if (key === '?') { e.preventDefault(); App.navigate('roadmap'); }
    });
  }

  function showFirstLaunchSetup() {
    const overlay = document.getElementById('setupOverlay');
    if (overlay) overlay.style.display = 'flex';
  }

  async function completeSetup(mode) {
    const overlay = document.getElementById('setupOverlay');
    if (overlay) overlay.style.display = 'none';
    localStorage.setItem('minato_setup_done', '1');

    if (mode === 'file') {
      const ok = await Storage.pickFolder();
      if (!ok) Storage.setMode('localStorage');
    } else {
      Storage.setMode('localStorage');
    }

    // Pre-load sample data into localStorage if data is null
    const keys = ['stock','orders','clients','finance','menu','recipes','notes','settings','dossiers'];
    for (const key of keys) {
      if (!Storage.get(key)) {
        try {
          const resp = await fetch(`data/${Storage.FILE_MAP[key]}`);
          if (resp.ok) {
            const data = await resp.json();
            await Storage.set(key, data);
          }
        } catch (e) {
          console.warn(`Could not load sample ${key}:`, e);
        }
      }
    }

    navigate('home');
    UI.toast('🍣 Welcome to Minato Sushi! Sample data loaded.', 'success');
  }

  return { init, navigate, renderHome, showFirstLaunchSetup, completeSetup };
})();

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
