/**
 * MINATO SUSHI — charts.js
 * Canvas-based sparklines, bar charts, area charts (no external dependencies)
 */

const Charts = (() => {

  // ── Draw Sparkline (area + line) ─────────────────────────────────────
  function drawSparkline(canvas, data, colorStart, colorEnd, lineColor) {
    if (!canvas || !data || data.length < 2) return;
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const min = 0;
    const max = Math.max(...data) * 1.15 || 1;
    const pad = { t: 4, b: 4, l: 2, r: 2 };
    const w = W - pad.l - pad.r;
    const h = H - pad.t - pad.b;

    const pts = data.map((v, i) => ({
      x: pad.l + (i / (data.length - 1)) * w,
      y: pad.t + h - ((v - min) / (max - min)) * h
    }));

    // Area fill
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + h);
    grad.addColorStop(0, colorStart + 'cc');
    grad.addColorStop(1, colorEnd + '00');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pad.t + h);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, pad.t + h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = lineColor || colorStart;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Last point dot
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = lineColor || colorStart;
    ctx.fill();
  }

  // ── Bar Chart (income vs expenses) ──────────────────────────────────
  function drawBarChart(canvas, labels, datasets, opts = {}) {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const pad = { t: 20, b: 40, l: 54, r: 20 };
    const cw = W - pad.l - pad.r;
    const ch = H - pad.t - pad.b;

    // Compute max
    const allVals = datasets.flatMap(ds => ds.data);
    const maxVal = Math.max(...allVals) * 1.15 || 1;

    // Grid lines
    const gridCount = 4;
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridCount; i++) {
      const y = pad.t + ch - (i / gridCount) * ch;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cw, y); ctx.stroke();
      ctx.fillStyle = 'rgba(148,163,184,0.7)';
      ctx.font = `10px Inter, sans-serif`;
      ctx.textAlign = 'right';
      const val = (maxVal / gridCount * i);
      ctx.fillText(val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val.toFixed(0), pad.l - 6, y + 3);
    }

    const groupW = cw / labels.length;
    const barW = (groupW * 0.7) / datasets.length;
    const barGap = groupW * 0.15 / (datasets.length + 1);

    datasets.forEach((ds, di) => {
      ds.data.forEach((val, li) => {
        const x = pad.l + li * groupW + barGap + di * (barW + barGap);
        const barH = (val / maxVal) * ch;
        const y = pad.t + ch - barH;

        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        grad.addColorStop(0, ds.colorTop || '#ff7657');
        grad.addColorStop(1, ds.colorBot || '#e84855');
        ctx.fillStyle = grad;
        const radius = Math.min(4, barW / 2);
        roundRect(ctx, x, y, barW, barH, radius);
        ctx.fill();
      });
    });

    // Labels
    ctx.fillStyle = 'rgba(148,163,184,0.9)';
    ctx.font = `11px Inter, sans-serif`;
    ctx.textAlign = 'center';
    labels.forEach((lbl, li) => {
      ctx.fillText(lbl, pad.l + li * groupW + groupW / 2, H - pad.b + 16);
    });

    // Legend
    if (opts.legend && datasets.length > 1) {
      let lx = pad.l;
      datasets.forEach(ds => {
        ctx.fillStyle = ds.colorTop || '#ff7657';
        ctx.fillRect(lx, H - 14, 10, 10);
        ctx.fillStyle = 'rgba(148,163,184,0.9)';
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(ds.label, lx + 13, H - 5);
        lx += ds.label.length * 7 + 30;
      });
    }
  }

  // ── Donut Chart (expense breakdown) ──────────────────────────────────
  function drawDonut(canvas, segments, opts = {}) {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const outerR = Math.min(cx, cy) - 10;
    const innerR = outerR * 0.6;

    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
    let startAngle = -Math.PI / 2;

    segments.forEach((seg, i) => {
      const sliceAngle = (seg.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      startAngle += sliceAngle;
    });

    // Center text
    if (opts.centerText) {
      ctx.fillStyle = 'var(--text-muted)';
      ctx.font = `bold 13px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.centerText, cx, cy);
    }
  }

  // ── Horizontal bar for BOM cost ──────────────────────────────────────
  function drawHorizontalBar(canvas, percent, color) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(148,163,184,0.15)';
    roundRect(ctx, 0, 0, W, H, H / 2); ctx.fill();
    ctx.fillStyle = color || '#ff6b6b';
    roundRect(ctx, 0, 0, Math.max(0, W * Math.min(percent, 1)), H, H / 2);
    ctx.fill();
  }

  // ── Helper ────────────────────────────────────────────────────────────
  function roundRect(ctx, x, y, w, h, r) {
    if (h < r * 2) r = h / 2;
    if (w < r * 2) r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  // ── Generate demo sparkline data ─────────────────────────────────────
  function generateDemoData(length = 14, base = 100, variance = 40) {
    return Array.from({ length }, () => Math.max(0, base + (Math.random() - 0.5) * variance * 2));
  }

  return { drawSparkline, drawBarChart, drawDonut, drawHorizontalBar, roundRect, generateDemoData };
})();
