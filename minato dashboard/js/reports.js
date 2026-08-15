/**
 * MINATO SUSHI — reports.js
 * Reports & Statistics module
 */

const ReportsModule = (() => {
  function render() {
    const container = document.getElementById('moduleContent');
    const orders = Storage.get('orders') || [];
    const settings = Storage.get('settings') || {};
    const today = UI.today();
    const thisMonth = today.slice(0, 7);

    const delivered = orders.filter(o => o.status === 'DELIVERED');
    const monthOrders = delivered.filter(o => o.createdAt?.startsWith(thisMonth));
    const todayOrders = delivered.filter(o => o.createdAt?.startsWith(today));
    const totalRevenue = delivered.reduce((s, o) => s + (o.total || 0), 0);
    const monthRevenue = monthOrders.reduce((s, o) => s + (o.total || 0), 0);
    const todayRevenue = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
    const aov = delivered.length > 0 ? totalRevenue / delivered.length : 0;

    // Top items
    const itemCounts = {};
    delivered.forEach(o => (o.items || []).forEach(i => {
      itemCounts[i.name] = (itemCounts[i.name] || 0) + i.quantity;
    }));
    const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Top clients
    const clients = Storage.get('clients') || [];
    const topClients = [...clients].sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0)).slice(0, 5);

    // Peak hours
    const hourCounts = {};
    delivered.forEach(o => {
      if (!o.createdAt) return;
      const h = new Date(o.createdAt).getHours();
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    });

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-title">📊 Reports & Statistics</div>
          <div class="page-subtitle">All-time analysis · ${delivered.length} total orders delivered</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" onclick="ReportsModule.exportCSV()">📤 Export CSV</button>
        </div>
      </div>

      <div class="kpi-grid mb-4">
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-salmon-gradient)"></div>
          <div class="kpi-header"><div class="kpi-icon-wrap" style="background:var(--color-salmon-subtle)">📅</div></div>
          <div class="kpi-value">${todayOrders.length}</div>
          <div class="kpi-label">Today's Deliveries</div>
          <canvas class="kpi-sparkline" id="rspk1" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-wasabi-gradient)"></div>
          <div class="kpi-header"><div class="kpi-icon-wrap" style="background:var(--color-wasabi-subtle)">💵</div></div>
          <div class="kpi-value">${UI.formatCurrency(monthRevenue, settings)}</div>
          <div class="kpi-label">This Month Revenue</div>
          <canvas class="kpi-sparkline" id="rspk2" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:var(--color-gold-gradient)"></div>
          <div class="kpi-header"><div class="kpi-icon-wrap" style="background:var(--color-gold-subtle)">📦</div></div>
          <div class="kpi-value">${UI.formatCurrency(aov, settings)}</div>
          <div class="kpi-label">Avg Order Value (AOV)</div>
          <canvas class="kpi-sparkline" id="rspk3" width="200" height="48"></canvas>
        </div>
        <div class="kpi-card">
          <div class="kpi-card-accent" style="background:linear-gradient(135deg,#60a5fa,#2563eb)"></div>
          <div class="kpi-header"><div class="kpi-icon-wrap" style="background:var(--color-blue-subtle)">🏆</div></div>
          <div class="kpi-value">${UI.formatCurrency(totalRevenue, settings)}</div>
          <div class="kpi-label">All-Time Revenue</div>
          <canvas class="kpi-sparkline" id="rspk4" width="200" height="48"></canvas>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header"><div class="card-title">🏆 Top Selling Items</div></div>
          <div class="card-body">
            ${topItems.length > 0 ? topItems.map(([name, qty], i) => `
              <div class="flex items-center gap-3 mb-3">
                <div style="width:24px;height:24px;border-radius:50%;background:var(--color-salmon-gradient);color:white;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;flex-shrink:0">${i + 1}</div>
                <div style="flex:1;min-width:0">
                  <div class="font-semibold text-sm truncate">${UI.escapeHtml(name.split('(')[0].trim())}</div>
                  <div class="progress-bar-track" style="height:5px;margin-top:5px">
                    <div class="progress-bar-fill progress-salmon" style="width:${Math.round(qty / (topItems[0][1] || 1) * 100)}%"></div>
                  </div>
                </div>
                <div class="badge badge-salmon">${qty} sold</div>
              </div>
            `).join('') : '<div class="empty-state" style="padding:20px"><div class="empty-state-icon">🍣</div><div class="text-muted text-sm">No data yet</div></div>'}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">👑 Top Clients</div></div>
          <div class="card-body">
            ${topClients.length > 0 ? topClients.map((c, i) => `
              <div class="delivery-item">
                <div class="delivery-avatar" style="background:${['var(--color-salmon-gradient)','var(--color-gold-gradient)','var(--color-wasabi-gradient)','linear-gradient(135deg,#60a5fa,#2563eb)','linear-gradient(135deg,#c084fc,#7c3aed)'][i]}">${getInitials(c.name)}</div>
                <div class="delivery-info">
                  <div class="delivery-name">${UI.escapeHtml(c.name)}</div>
                  <div class="delivery-addr">${c.ordersCount || 0} orders · Last: ${c.lastOrderDate ? UI.formatDateShort(c.lastOrderDate) : '—'}</div>
                </div>
                <div class="delivery-total">${UI.formatCurrency(c.totalSpent || 0, settings)}</div>
              </div>
            `).join('') : '<div class="empty-state" style="padding:20px"><div class="empty-state-icon">👥</div><div class="text-muted text-sm">No client data yet</div></div>'}
          </div>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-header"><div class="card-title">⏰ Peak Order Hours</div></div>
        <div class="card-body">
          <div class="chart-container" style="height:160px"><canvas id="peakHoursChart"></canvas></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">📅 Monthly Revenue Summary</div></div>
        <div class="card-body">
          <div class="chart-container" style="height:200px"><canvas id="monthlyChart"></canvas></div>
        </div>
      </div>
    `;

    drawSparklines();
    setTimeout(() => { drawPeakHours(hourCounts); drawMonthly(orders, settings); }, 50);
  }

  function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  function drawSparklines() {
    const data1 = Charts.generateDemoData(14, 4, 4);
    const data2 = Charts.generateDemoData(14, 280, 120);
    const data3 = Charts.generateDemoData(14, 32, 14);
    const data4 = Charts.generateDemoData(14, 800, 200);
    const c1 = document.getElementById('rspk1'), c2 = document.getElementById('rspk2'),
          c3 = document.getElementById('rspk3'), c4 = document.getElementById('rspk4');
    if (c1) Charts.drawSparkline(c1, data1, '#ff6b6b', '#e84855', '#ff6b6b');
    if (c2) Charts.drawSparkline(c2, data2, '#10b981', '#059669', '#10b981');
    if (c3) Charts.drawSparkline(c3, data3, '#f59e0b', '#d97706', '#f59e0b');
    if (c4) Charts.drawSparkline(c4, data4, '#3b82f6', '#1d4ed8', '#3b82f6');
  }

  function drawPeakHours(hourCounts) {
    const c = document.getElementById('peakHoursChart');
    if (!c) return;
    const hours = Array.from({ length: 24 }, (_, h) => ({ h, count: hourCounts[h] || 0 }));
    const labels = hours.map(h => h.h % 4 === 0 ? `${h.h}h` : '');
    Charts.drawBarChart(c, labels, [{ label: 'Orders', data: hours.map(h => h.count), colorTop: '#8b5cf6', colorBot: '#7c3aed' }]);
  }

  function drawMonthly(orders, settings) {
    const c = document.getElementById('monthlyChart');
    if (!c) return;
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { label: d.toLocaleString('en', { month: 'short' }), key: d.toISOString().slice(0, 7) };
    });
    const data = months.map(m => orders.filter(o => o.status === 'DELIVERED' && o.createdAt?.startsWith(m.key)).reduce((s, o) => s + (o.total || 0), 0));
    Charts.drawBarChart(c, months.map(m => m.label), [{ label: 'Revenue', data, colorTop: '#ff7657', colorBot: '#e84855' }]);
  }

  function exportCSV() {
    const orders = (Storage.get('orders') || []).filter(o => o.status === 'DELIVERED');
    const settings = Storage.get('settings') || {};
    const rows = [['Order #', 'Date', 'Client', 'Zone', 'Items', 'Subtotal', 'Delivery', 'Discount', 'Total', 'Payment']];
    orders.forEach(o => {
      rows.push([
        o.orderNumber, o.createdAt?.slice(0, 10), o.clientName, o.deliveryZone,
        (o.items || []).map(i => `${i.quantity}x ${i.name}`).join('; '),
        o.subtotal, o.deliveryFee, o.discount, o.total, o.paymentMethod
      ]);
    });
    const csv = rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `minato-report-${UI.today()}.csv`; a.click();
    URL.revokeObjectURL(url);
    UI.toast('📤 Report exported as CSV', 'success');
  }

  return { render, exportCSV };
})();
