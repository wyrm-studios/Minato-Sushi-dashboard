/**
 * MINATO SUSHI — finance.js
 * Finance & budget module
 */

const FinanceModule = (() => {
  let view = 'overview'; // 'overview' | 'income' | 'expenses' | 'budget'

  function getData() { return Storage.get('finance') || { transactions: [], budgetGoals: [] }; }
  async function saveData(d) { await Storage.set('finance', d); }

  function render() {
    const container = document.getElementById('moduleContent');
    const data = getData();
    const settings = Storage.get('settings') || {};
    const txns = data.transactions || [];

    const today = UI.today();
    const thisMonth = today.slice(0, 7);
    const monthTxns = txns.filter(t => t.date?.startsWith(thisMonth));
    const income = monthTxns.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const expenses = monthTxns.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
    const profit = income - expenses;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">💰 Finance & Budget</div>
          <div class="page-subtitle">${thisMonth} · Profit: ${UI.formatCurrency(profit, settings)}</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" onclick="FinanceModule.addExpense()">➕ Expense</button>
          <button class="btn btn-primary btn-sm" onclick="FinanceModule.addIncome()">💵 Add Income</button>
        </div>
      </div>

      <div class="kpi-grid mb-4" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-wasabi-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-wasabi-subtle)">💵</div>
          </div>
          <div class="kpi-value">${UI.formatCurrency(income, settings)}</div>
          <div class="kpi-label">Month Income</div>
          <canvas class="kpi-sparkline" id="spkIncome" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-salmon-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-salmon-subtle)">📉</div>
          </div>
          <div class="kpi-value">${UI.formatCurrency(expenses, settings)}</div>
          <div class="kpi-label">Month Expenses</div>
          <canvas class="kpi-sparkline" id="spkExpenses" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-gold-gradient)"></div>
          <div class="kpi-header">
            <div class="kpi-icon-wrap" style="background:var(--color-gold-subtle)">📊</div>
          </div>
          <div class="kpi-value" style="color:${profit >= 0 ? 'var(--color-wasabi)' : '#dc2626'}">${UI.formatCurrency(profit, settings)}</div>
          <div class="kpi-label">Month Profit</div>
          <canvas class="kpi-sparkline" id="spkProfit" width="200" height="48"></canvas>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header">
            <div class="card-title">📈 Income vs Expenses (Last 7 days)</div>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:200px"><canvas id="barChart"></canvas></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">🥧 Expense Breakdown</div>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:160px;display:flex;align-items:center;justify-content:center"><canvas id="donutChart" style="max-width:160px;max-height:160px"></canvas></div>
            <div id="donutLegend" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"></div>
          </div>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-header">
          <div class="card-title">🎯 Budget Goals — ${thisMonth}</div>
          <button class="btn btn-sm btn-secondary" onclick="FinanceModule.openAddGoal()">+ Goal</button>
        </div>
        <div class="card-body" id="budgetGoalsBody"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">📋 Recent Transactions</div>
          <div class="flex gap-2">
            <button class="btn btn-sm btn-ghost" onclick="FinanceModule.addExpense()">+ Expense</button>
            <button class="btn btn-sm btn-primary" onclick="FinanceModule.addIncome()">+ Income</button>
          </div>
        </div>
        <div class="card-body-flush">
          <table class="data-table">
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Amount</th><th></th></tr></thead>
            <tbody id="txnTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    renderBudgetGoals();
    renderTransactions();
    drawCharts(txns, settings);
  }

  function drawCharts(txns, settings) {
    // Sparklines
    const last14 = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
      return txns.filter(t => t.date === d && t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    });
    const last14exp = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
      return txns.filter(t => t.date === d && t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
    });
    const spkI = document.getElementById('spkIncome');
    const spkE = document.getElementById('spkExpenses');
    const spkP = document.getElementById('spkProfit');
    if (spkI) Charts.drawSparkline(spkI, last14, '#10b981', '#059669', '#10b981');
    if (spkE) Charts.drawSparkline(spkE, last14exp, '#ff6b6b', '#e84855', '#ff6b6b');
    if (spkP) Charts.drawSparkline(spkP, last14.map((v, i) => Math.max(0, v - last14exp[i])), '#f59e0b', '#d97706', '#f59e0b');

    // Bar chart (last 7 days)
    const labels = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
    });
    const incomeData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
      return txns.filter(t => t.date === d && t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    });
    const expData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
      return txns.filter(t => t.date === d && t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
    });

    setTimeout(() => {
      const bc = document.getElementById('barChart');
      if (bc) Charts.drawBarChart(bc, labels, [
        { label: 'Income', data: incomeData, colorTop: '#34d399', colorBot: '#059669' },
        { label: 'Expenses', data: expData, colorTop: '#ff7657', colorBot: '#e84855' }
      ], { legend: true });

      // Donut
      const expCats = {};
      txns.filter(t => t.type === 'EXPENSE').forEach(t => {
        expCats[t.category] = (expCats[t.category] || 0) + t.amount;
      });
      const catColors = ['#ff6b6b', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];
      const segs = Object.entries(expCats).map(([k, v], i) => ({ label: k, value: v, color: catColors[i % catColors.length] }));
      const dc = document.getElementById('donutChart');
      if (dc) {
        dc.style.width = '160px'; dc.style.height = '160px';
        Charts.drawDonut(dc, segs, { centerText: 'Costs' });
      }
      const legend = document.getElementById('donutLegend');
      if (legend) {
        legend.innerHTML = segs.map(s => `
          <div class="flex items-center gap-1 text-xs">
            <span style="width:10px;height:10px;border-radius:50%;background:${s.color};flex-shrink:0"></span>
            <span class="text-muted">${s.label}</span>
          </div>`).join('');
      }
    }, 50);
  }

  function renderBudgetGoals() {
    const data = getData();
    const settings = Storage.get('settings') || {};
    const goals = data.budgetGoals || [];
    const container = document.getElementById('budgetGoalsBody');
    if (!container) return;
    if (goals.length === 0) {
      container.innerHTML = `<div class="text-muted text-sm text-center" style="padding:12px">No budget goals set. Click "+ Goal" to add one.</div>`;
      return;
    }
    container.innerHTML = goals.map(g => {
      const pct = Math.min(1, (g.currentAmount || 0) / (g.targetAmount || 1));
      const over = g.category !== 'Revenue' && pct > 0.9;
      return `<div class="progress-bar-wrap">
        <div class="progress-bar-header">
          <div>
            <div class="progress-bar-label">${UI.escapeHtml(g.title)}</div>
            <div class="text-xs text-muted">${g.category} · ${g.period}</div>
          </div>
          <div class="flex items-center gap-2">
            <div class="progress-bar-values">${UI.formatCurrency(g.currentAmount || 0, settings)} / ${UI.formatCurrency(g.targetAmount, settings)}</div>
            <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:2px 6px;font-size:0.7rem" onclick="FinanceModule.deleteGoal('${g.id}')" title="Remove Goal">🗑️</button>
          </div>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill progress-${g.color || 'salmon'}" style="width:${(pct * 100).toFixed(1)}%"></div>
        </div>
        <div class="text-xs mt-1" style="color:${over ? '#dc2626' : 'var(--text-muted)'}">
          ${over ? '⚠️ Approaching limit!' : Math.round(pct * 100) + '% used'}
        </div>
      </div>`;
    }).join('');
  }

  function renderTransactions() {
    const data = getData();
    const settings = Storage.get('settings') || {};
    const txns = [...(data.transactions || [])].sort((a, b) => b.date.localeCompare(a.date));
    const tbody = document.getElementById('txnTableBody');
    if (!tbody) return;
    if (txns.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state" style="padding:24px"><div class="empty-state-icon">💳</div><div class="empty-state-title">No transactions yet</div></div></td></tr>`;
      return;
    }
    tbody.innerHTML = txns.slice(0, 20).map(t => `
      <tr>
        <td class="muted text-xs">${t.date}</td>
        <td><span class="badge ${t.type === 'INCOME' ? 'badge-wasabi' : 'badge-salmon'}">${t.type}</span></td>
        <td class="text-xs muted">${UI.escapeHtml(t.category)}</td>
        <td class="text-sm">${UI.escapeHtml(t.description)}</td>
        <td><strong style="color:${t.type === 'INCOME' ? 'var(--color-wasabi)' : 'var(--color-salmon)'}">
          ${t.type === 'INCOME' ? '+' : '−'}${UI.formatCurrency(t.amount, settings)}
        </strong></td>
        <td onclick="event.stopPropagation()">
          <button class="btn btn-sm btn-ghost" style="color:#dc2626;padding:3px 8px;font-size:0.75rem" onclick="FinanceModule.deleteTransaction('${t.id}')">🗑️ Remove</button>
        </td>
      </tr>
    `).join('');
  }

  function addIncome() {
    const settings = Storage.get('settings') || {};
    UI.createModal('addIncomeModal', '💵 Record Income',
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Date *</label><input id="txDate" class="form-control" type="date" value="${UI.today()}"></div>
        <div class="form-group"><label class="form-label">Amount (${settings.business?.currency || '$'}) *</label><input id="txAmt" class="form-control" type="number" min="0" step="0.01"></div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Category</label>
        <select id="txCat" class="form-control">
          <option value="Sales & Deliveries">Sales & Deliveries</option>
          <option value="Catering">Catering</option>
          <option value="Other Income">Other Income</option>
        </select>
      </div>
      <div class="form-group mb-3"><label class="form-label">Description</label><input id="txDesc" class="form-control" placeholder="Daily sales, catering order..."></div>
      <div class="form-group"><label class="form-label">Payment Method</label>
        <select id="txPay" class="form-control">
          <option>Mixed (Card/Cash)</option><option>Card Online</option><option>Cash</option><option>Bank Transfer</option>
        </select>
      </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('addIncomeModal')">Cancel</button>
       <button class="btn btn-success btn-sm" onclick="FinanceModule.saveTransaction('INCOME','addIncomeModal')">💾 Save Income</button>`,
      'modal-sm'
    );
  }

  const DEFAULT_EXPENSE_CATS = [
    "Suppliers & Fish",
    "Packaging",
    "Delivery & Fuel",
    "Utilities & Kitchen",
    "Marketing",
    "Equipment",
    "Other"
  ];

  function addExpense() {
    const settings = Storage.get('settings') || {};
    const cats = (settings.categories?.expenses && settings.categories.expenses.length > 0) ? settings.categories.expenses : DEFAULT_EXPENSE_CATS;
    UI.createModal('addExpModal', '📉 Record Expense',
      `<div class="form-row mb-3">
        <div class="form-group"><label class="form-label">Date *</label><input id="txDate" class="form-control" type="date" value="${UI.today()}"></div>
        <div class="form-group"><label class="form-label">Amount (${settings.business?.currency || '$'}) *</label><input id="txAmt" class="form-control" type="number" min="0" step="0.01"></div>
      </div>
      <div class="form-group mb-3"><label class="form-label">Category</label>
        <select id="txCat" class="form-control">
          ${cats.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group mb-3"><label class="form-label">Description</label><input id="txDesc" class="form-control" placeholder="Nordic Seafood invoice #..."></div>
      <div class="form-group"><label class="form-label">Supplier / Vendor</label><input id="txSupplier" class="form-control" placeholder="Supplier name (optional)"></div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('addExpModal')">Cancel</button>
       <button class="btn btn-danger btn-sm" onclick="FinanceModule.saveTransaction('EXPENSE','addExpModal')">💾 Save Expense</button>`,
      'modal-sm'
    );
  }

  async function saveTransaction(type, modalId) {
    const amt = parseFloat(document.getElementById('txAmt').value) || 0;
    if (amt <= 0) { UI.toast('Enter a valid amount', 'error'); return; }
    const data = getData();
    const txn = {
      id: UI.genId('TX'),
      date: document.getElementById('txDate').value || UI.today(),
      type,
      category: document.getElementById('txCat').value,
      amount: amt,
      description: document.getElementById('txDesc').value.trim(),
      supplier: document.getElementById('txSupplier')?.value.trim() || null,
      paymentMethod: document.getElementById('txPay')?.value || null,
    };
    data.transactions = data.transactions || [];
    data.transactions.push(txn);
    await saveData(data);
    UI.closeModal(modalId);
    UI.toast(`✅ ${type === 'INCOME' ? 'Income' : 'Expense'} recorded`, 'success');
    render();
  }

  async function deleteTransaction(id) {
    UI.confirm('Delete this transaction?', 'Delete Transaction?', async () => {
      const data = getData();
      data.transactions = (data.transactions || []).filter(t => t.id !== id);
      await saveData(data);
      UI.toast('Transaction deleted', 'info');
      render();
    });
  }

  function openAddGoal() {
    const settings = Storage.get('settings') || {};
    UI.createModal('addGoalModal', '🎯 Add Budget Goal',
      `<div class="form-group mb-3"><label class="form-label">Goal Title *</label><input id="gTitle" class="form-control" placeholder="August Revenue Target..."></div>
       <div class="form-row mb-3">
         <div class="form-group"><label class="form-label">Target Amount</label><input id="gTarget" class="form-control" type="number" min="0" step="0.01"></div>
         <div class="form-group"><label class="form-label">Current Amount</label><input id="gCurrent" class="form-control" type="number" min="0" step="0.01" value="0"></div>
       </div>
       <div class="form-row">
         <div class="form-group"><label class="form-label">Category</label><input id="gCat" class="form-control" value="Revenue"></div>
         <div class="form-group"><label class="form-label">Color</label>
           <select id="gColor" class="form-control">
             <option value="salmon">Salmon</option><option value="wasabi">Wasabi</option><option value="gold">Gold</option><option value="blue">Blue</option>
           </select>
         </div>
       </div>`,
      `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('addGoalModal')">Cancel</button>
       <button class="btn btn-primary btn-sm" onclick="FinanceModule.saveGoal()">💾 Add Goal</button>`,
      'modal-sm'
    );
  }

  async function saveGoal() {
    const title = document.getElementById('gTitle').value.trim();
    if (!title) { UI.toast('Goal title required', 'error'); return; }
    const data = getData();
    data.budgetGoals = data.budgetGoals || [];
    data.budgetGoals.push({
      id: UI.genId('BG'),
      title,
      targetAmount: parseFloat(document.getElementById('gTarget').value) || 0,
      currentAmount: parseFloat(document.getElementById('gCurrent').value) || 0,
      category: document.getElementById('gCat').value,
      color: document.getElementById('gColor').value,
      period: UI.today().slice(0, 7)
    });
    await saveData(data);
    UI.closeModal('addGoalModal');
    UI.toast('✅ Budget goal added', 'success');
    render();
  }

  return { render, addIncome, addExpense, saveTransaction, deleteTransaction, openAddGoal, saveGoal };
})();
