/**
 * MINATO SUSHI — roadmap.js
 * Visual System Roadmap, Master Operating Blueprint, and Interactive Daily Checklist
 */

const RoadmapModule = (() => {
  let activeTab = 'workflow'; // 'workflow' | 'modules' | 'checklist' | 'shortcuts'

  function setTab(tab) {
    activeTab = tab;
    render();
  }

  function render() {
    const container = document.getElementById('moduleContent');
    const settings = Storage.get('settings') || {};

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">🗺️ Minato Sushi — Master Roadmap & Guide</div>
          <div class="page-subtitle">Your visual operating blueprint: how everything connects and works effortlessly</div>
        </div>
        <div class="page-actions">
          <div class="flex gap-1" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-sm);padding:2px">
            <button class="btn btn-sm ${activeTab === 'workflow' ? 'btn-primary' : 'btn-ghost'}" onclick="RoadmapModule.setTab('workflow')">🔄 Daily Operating Flow</button>
            <button class="btn btn-sm ${activeTab === 'modules' ? 'btn-primary' : 'btn-ghost'}" onclick="RoadmapModule.setTab('modules')">🍱 Module Map</button>
            <button class="btn btn-sm ${activeTab === 'checklist' ? 'btn-primary' : 'btn-ghost'}" onclick="RoadmapModule.setTab('checklist')">✅ Chef's Daily Checklist</button>
            <button class="btn btn-sm ${activeTab === 'shortcuts' ? 'btn-primary' : 'btn-ghost'}" onclick="RoadmapModule.setTab('shortcuts')">⚡ Quick Shortcuts</button>
          </div>
        </div>
      </div>

      <!-- Quick Super-Easy Action Banner -->
      <div class="card mb-6" style="background:linear-gradient(135deg, rgba(255,107,107,0.12), rgba(16,185,129,0.12));border:1.5px solid var(--color-salmon-subtle);position:relative;overflow:hidden">
        <div style="position:absolute;bottom:0;right:0;width:280px;height:100%;background:url('assets/texture.png') no-repeat bottom right;background-size:220px auto;opacity:0.08;pointer-events:none"></div>
        <div class="card-body flex items-center justify-between" style="flex-wrap:wrap;gap:16px">
          <div class="flex items-center gap-4">
            <img src="assets/logo-mark.png" alt="Minato" style="width:64px;height:64px;object-fit:contain;border-radius:50%;background:rgba(255,255,255,0.07);padding:6px;box-shadow:0 6px 20px rgba(0,0,0,0.3);flex-shrink:0">
            <div>
              <img src="assets/logo-wordmark.png" alt="MINATO SUSHI" style="height:20px;object-fit:contain;filter:brightness(0) invert(1);opacity:0.85;display:block;margin-bottom:6px">
              <div class="text-sm text-muted" style="max-width:560px">
                You prepare, sell, and deliver sushi — Minato takes care of the math, recipe costing, stock deductions, receipt printing, and auto-saving to your hard drive.
              </div>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-primary" onclick="OrdersModule.openNewOrder()">⚡ + 1-Click New Order</button>
            <button class="btn btn-secondary" onclick="App.navigate('home')">🏠 Back to Dashboard</button>
          </div>
        </div>
      </div>

      <!-- TAB CONTENT -->
      <div id="roadmapTabContent">
        ${activeTab === 'workflow' ? renderWorkflowTab() : ''}
        ${activeTab === 'modules' ? renderModulesTab() : ''}
        ${activeTab === 'checklist' ? renderChecklistTab() : ''}
        ${activeTab === 'shortcuts' ? renderShortcutsTab() : ''}
      </div>
    `;
  }

  // ── TAB 1: Visual End-to-End Operating Workflow ─────────────────────────
  function renderWorkflowTab() {
    return `
      <div class="card mb-6">
        <div class="card-header">
          <div class="card-title">🔄 Complete 5-Step Operating Lifecycle</div>
          <span class="badge badge-wasabi">100% Automated Lifecycle</span>
        </div>
        <div class="card-body">
          <p class="text-sm text-muted mb-6">Here is how data automatically flows through your Minato dashboard during each order:</p>
          
          <div class="workflow-roadmap-grid">
            
            <!-- Step 1 -->
            <div class="workflow-step-card">
              <div class="workflow-step-num">1</div>
              <div class="workflow-step-icon">📦</div>
              <div class="workflow-step-title">Stock & Ingredients</div>
              <div class="workflow-step-desc">
                Raw ingredients (salmon, tuna, rice, nori, boxes) are tracked with minimum alert levels and costs.
              </div>
              <div class="workflow-step-tag">Auto-Warns on Low</div>
              <button class="btn btn-sm btn-ghost mt-3" style="width:100%" onclick="App.navigate('stock')">Open Stock →</button>
            </div>

            <!-- Arrow -->
            <div class="workflow-arrow">➜</div>

            <!-- Step 2 -->
            <div class="workflow-step-card">
              <div class="workflow-step-num">2</div>
              <div class="workflow-step-icon">📖</div>
              <div class="workflow-step-title">Recipe BOM Costing</div>
              <div class="workflow-step-desc">
                Each roll has exact ingredient gram formulas. Cost and profit margins are calculated automatically.
              </div>
              <div class="workflow-step-tag">Auto Margin Calc</div>
              <button class="btn btn-sm btn-ghost mt-3" style="width:100%" onclick="App.navigate('menu')">Open Recipes →</button>
            </div>

            <!-- Arrow -->
            <div class="workflow-arrow">➜</div>

            <!-- Step 3 -->
            <div class="workflow-step-card" style="border-color:var(--color-salmon)">
              <div class="workflow-step-num" style="background:var(--color-salmon-gradient)">3</div>
              <div class="workflow-step-icon">📜</div>
              <div class="workflow-step-title">Order Received</div>
              <div class="workflow-step-desc">
                Pick client, select rolls, delivery zone fee is added. Warns if ingredients are running low!
              </div>
              <div class="workflow-step-tag" style="background:var(--color-salmon-subtle);color:var(--color-salmon)">1-Click Order Form</div>
              <button class="btn btn-sm btn-primary mt-3" style="width:100%" onclick="OrdersModule.openNewOrder()">+ Create Order</button>
            </div>

            <!-- Arrow -->
            <div class="workflow-arrow">➜</div>

            <!-- Step 4 -->
            <div class="workflow-step-card">
              <div class="workflow-step-num">4</div>
              <div class="workflow-step-icon">🛵</div>
              <div class="workflow-step-title">Kitchen Prep & Delivery</div>
              <div class="workflow-step-desc">
                1-click advance: <strong>PENDING ➜ PREPARING ➜ OUT FOR DELIVERY</strong>. Print thermal receipt slips instantly.
              </div>
              <div class="workflow-step-tag">Printable Slips</div>
              <button class="btn btn-sm btn-ghost mt-3" style="width:100%" onclick="App.navigate('orders')">View Orders →</button>
            </div>

            <!-- Arrow -->
            <div class="workflow-arrow">➜</div>

            <!-- Step 5 -->
            <div class="workflow-step-card" style="border-color:var(--color-wasabi)">
              <div class="workflow-step-num" style="background:var(--color-wasabi-gradient)">5</div>
              <div class="workflow-step-icon">💰</div>
              <div class="workflow-step-title">Delivered & Auto-Sync</div>
              <div class="workflow-step-desc">
                Click <strong>DELIVERED</strong>: Ingredients are automatically deducted from stock, sales logged in Finance, and client points updated!
              </div>
              <div class="workflow-step-tag" style="background:var(--color-wasabi-subtle);color:var(--color-wasabi)">Auto Stock Deduction</div>
              <button class="btn btn-sm btn-ghost mt-3" style="width:100%" onclick="App.navigate('finance')">View Profit →</button>
            </div>

          </div>
        </div>
      </div>

      <!-- Quick Interactive Workflow Simulator -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">💡 How to Make Everything "Too Easy" (Cheatsheet)</div>
        </div>
        <div class="card-body">
          <div class="grid-3">
            <div style="background:var(--bg-card-subtle);padding:18px;border-radius:var(--radius-md);border-left:3px solid var(--color-salmon)">
              <div class="font-bold mb-1">1. Take an Order in 10 Seconds</div>
              <div class="text-xs text-muted" style="line-height:1.6">
                Press the <strong>[📜 New Order]</strong> button anywhere on the screen ➜ Select the client ➜ Click the sushi items ➜ Click <strong>Create Order</strong>. Done!
              </div>
            </div>
            <div style="background:var(--bg-card-subtle);padding:18px;border-radius:var(--radius-md);border-left:3px solid var(--color-wasabi)">
              <div class="font-bold mb-1">2. Complete & Deduct Stock</div>
              <div class="text-xs text-muted" style="line-height:1.6">
                When you deliver the sushi, click the green <strong>▶ Advance</strong> button on the order until it says <strong>DELIVERED</strong>. The system automatically subtracts all fish, rice, avocado, and packaging from your inventory.
              </div>
            </div>
            <div style="background:var(--bg-card-subtle);padding:18px;border-radius:var(--radius-md);border-left:3px solid var(--color-gold)">
              <div class="font-bold mb-1">3. Zero Data Loss Auto-Save</div>
              <div class="text-xs text-muted" style="line-height:1.6">
                Look at the top right: <strong>🟢 Disk Sync Active</strong>. Every change saves immediately to your local <code>/data/</code> JSON files on your PC. No need to press "Save All".
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ── TAB 2: Module Directory Map ─────────────────────────────────────────
  function renderModulesTab() {
    const modulesList = [
      { icon: '🏠', title: 'Dashboard Home', desc: 'Live sales, active deliveries radar, low stock alerts, quick 1-click buttons.', target: 'home' },
      { icon: '🗄️', title: 'Filing Cabinet (Dossiers)', desc: 'Full office filing cabinet tree. View any order, stock, or client as a stamped paper document.', target: 'dossier' },
      { icon: '📦', title: 'Stock & Inventory', desc: 'Ingredients table, "What\'s Left / What\'s Not" matrix, expiry warnings, 1-click restock.', target: 'stock' },
      { icon: '📜', title: 'Orders Hub', desc: 'Order pipeline with status stepper, thermal receipt printing, discount & zone calculation.', target: 'orders' },
      { icon: '👥', title: 'Client CRM', desc: 'VIP clients, delivery addresses, customer order history, allergy & preference notes.', target: 'clients' },
      { icon: '🍱', title: 'Menu & Recipes (BOM)', desc: 'Sushi catalog, recipe ingredient formulas, automated cost-per-roll and profit margin analysis.', target: 'menu' },
      { icon: '💰', title: 'Finance & Budget', desc: 'Income and expense tracking, profit calculation, expense donut chart, monthly budget goals.', target: 'finance' },
      { icon: '📊', title: 'Reports & Analytics', desc: 'Bestselling sushi items, peak delivery hours, average order value, exportable CSV reports.', target: 'reports' },
      { icon: '📌', title: 'Kitchen Notes & Docs', desc: 'Sticky pinboard for summer rice ratios, fish temperature checks, supplier contacts.', target: 'notes' },
      { icon: '⚙️', title: 'Settings & Auto-Save', desc: 'Custom categories, delivery zones, currency symbol, dark mode, manual & auto-backups.', target: 'settings' }
    ];

    return `
      <div class="grid-2 mb-6">
        ${modulesList.map(m => `
          <div class="card" style="cursor:pointer;transition:transform 0.2s,border-color 0.2s" onclick="App.navigate('${m.target}')"
               onmouseenter="this.style.transform='translateY(-3px)';this.style.borderColor='var(--color-salmon)'"
               onmouseleave="this.style.transform='';this.style.borderColor='var(--border-light)'">
            <div class="card-body flex items-center gap-4">
              <div style="font-size:2.2rem;width:54px;height:54px;background:var(--bg-card-subtle);border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0">${m.icon}</div>
              <div style="flex:1">
                <div class="font-bold text-sm mb-1">${m.title}</div>
                <div class="text-xs text-muted" style="line-height:1.5">${m.desc}</div>
              </div>
              <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation();App.navigate('${m.target}')">Open →</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ── TAB 3: Chef's Daily Checklist ───────────────────────────────────────
  function renderChecklistTab() {
    const defaultChecklists = [
      {
        title: '🌅 Morning Setup (08:00 - 10:00)',
        color: 'salmon',
        tasks: [
          { id: 'chk_1', text: 'Check fresh salmon & tuna core temperature upon delivery (<= 3°C)' },
          { id: 'chk_2', text: 'Filet, debone, and cold-store fish in vacuum drawers' },
          { id: 'chk_3', text: 'Wash and cook Koshihikari sushi rice, fold with Sushizu vinegar' },
          { id: 'chk_4', text: 'Check Stock Alerts in dashboard for any low packaging or avocados' },
          { id: 'chk_5', text: 'Review today\'s pre-orders in Orders ➜ Today tab' }
        ]
      },
      {
        title: '🥢 Rush Hour Operations (11:30 - 20:30)',
        color: 'wasabi',
        tasks: [
          { id: 'chk_6', text: 'Take new orders using "+ New Order" (auto calculates delivery fee)' },
          { id: 'chk_7', text: 'Advance order to "PREPARING" and print thermal receipt slip' },
          { id: 'chk_8', text: 'Pack order in eco-boxes with chopsticks, soy sauce & wasabi' },
          { id: 'chk_9', text: 'Dispatch scooter and advance order to "OUT FOR DELIVERY"' },
          { id: 'chk_10', text: 'Collect payment and mark "DELIVERED" (auto deducts ingredients)' }
        ]
      },
      {
        title: '🌙 Evening Closing & Cash-Up (21:00)',
        color: 'gold',
        tasks: [
          { id: 'chk_11', text: 'Log any supplier cash/card receipts in Finance ➜ + Expense' },
          { id: 'chk_12', text: 'Review today\'s total profit in Dashboard Home KPI cards' },
          { id: 'chk_13', text: 'Sanitize sushi boards, knives, and prep area' },
          { id: 'chk_14', text: 'Check Expiry Alert in Stock for items expiring tomorrow' },
          { id: 'chk_15', text: 'Click "Backup Data" in sidebar footer for peace of mind' }
        ]
      }
    ];

    return `
      <div class="grid-3 mb-6">
        ${defaultChecklists.map(sec => `
          <div class="card" style="border-top:3px solid var(--color-${sec.color})">
            <div class="card-header">
              <div class="card-title text-sm">${sec.title}</div>
            </div>
            <div class="card-body">
              ${sec.tasks.map(t => {
                const checked = localStorage.getItem(`minato_chk_${t.id}`) === 'true';
                return `
                  <label class="flex items-start gap-3 mb-3 cursor-pointer" style="font-size:0.82rem;line-height:1.5">
                    <input type="checkbox" style="margin-top:3px;accent-color:var(--color-salmon);cursor:pointer"
                           ${checked ? 'checked' : ''}
                           onchange="RoadmapModule.toggleCheck('${t.id}', this.checked)">
                    <span style="color:${checked ? 'var(--text-muted)' : 'var(--text-main)'};text-decoration:${checked ? 'line-through' : 'none'}">${t.text}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="flex justify-end">
        <button class="btn btn-secondary btn-sm" onclick="RoadmapModule.resetChecklists()">🔄 Reset Daily Checklist</button>
      </div>
    `;
  }

  // ── TAB 4: Quick Shortcuts ──────────────────────────────────────────────
  function renderShortcutsTab() {
    return `
      <div class="card mb-6">
        <div class="card-header"><div class="card-title">⚡ Keyboard Shortcuts & Quick Jumps</div></div>
        <div class="card-body">
          <p class="text-sm text-muted mb-4">Press any of these keys on your keyboard from anywhere in the app to jump instantly:</p>
          
          <div class="grid-2" style="gap:16px">
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">New Order Modal</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">N</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Stock Management</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">S</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Orders Pipeline</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">O</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Clients Directory</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">C</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Finance & Profit</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">F</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Menu & Recipes</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">M</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Filing Cabinet (Dossiers)</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">D</kbd>
            </div>
            <div class="flex items-center justify-between p-3" style="background:var(--bg-card-subtle);border-radius:var(--radius-sm)">
              <span class="text-sm font-semibold">Master Roadmap / Guide</span>
              <kbd style="background:var(--bg-card);border:1px solid var(--border-medium);padding:4px 10px;border-radius:4px;font-weight:800;font-family:monospace">R</kbd>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function toggleCheck(id, val) {
    localStorage.setItem(`minato_chk_${id}`, val ? 'true' : 'false');
    render();
  }

  function resetChecklists() {
    UI.confirm('Reset all daily checkboxes for a new day?', 'Reset Daily Checklist', () => {
      for (let i = 1; i <= 15; i++) {
        localStorage.removeItem(`minato_chk_chk_${i}`);
      }
      UI.toast('🌅 Daily checklist reset for a fresh shift!', 'success');
      render();
    }, false);
  }

  return { render, setTab, toggleCheck, resetChecklists };
})();
