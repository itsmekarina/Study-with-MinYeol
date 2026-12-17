/* ===== StudywithMinYeol Zero-Dependency SVG Charts (Offline & Theme-Aware) ===== */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function barChart(data, { height = 180, unit = '', emptyText = 'Chưa có dữ liệu' } = {}) {
    if (!data || !data.length || data.every(d => !d.value)) {
      return `<div class="empty">${esc(emptyText)}</div>`;
    }
    const max = Math.max(...data.map(d => d.value), 1);
    const w = Math.max(320, data.length * 42);
    const padL = 34, padB = 28, padT = 18, padR = 12;
    const ch = height - padT - padB;
    const bw = Math.min(28, (w - padL - padR) / data.length * 0.62);
    const step = (w - padL - padR) / data.length;
    const bars = data.map((d, i) => {
      const h = Math.max(2, Math.round((d.value / max) * ch));
      const x = padL + i * step + (step - bw) / 2;
      const y = padT + ch - h;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h}" rx="6" fill="var(--accent)" opacity="0.88">
            <title>${esc(d.label)}: ${d.value}${esc(unit)}</title>
          </rect>
          ${d.value > 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--swm-muted)">${d.value}</text>` : ''}
          <text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="10" fill="var(--swm-muted)">${esc(d.label)}</text>
        </g>`;
    }).join('');
    return `<div style="overflow-x:auto"><svg viewBox="0 0 ${w} ${height}" style="width:100%;max-height:${height}px;display:block">
      <line x1="${padL}" y1="${padT + ch}" x2="${w - padR}" y2="${padT + ch}" stroke="var(--swm-border)" stroke-width="1"/>
      ${bars}
    </svg></div>`;
  }

  function lineChart(data, { height = 180, unit = '', emptyText = 'Chưa có dữ liệu' } = {}) {
    if (!data || data.length < 2) return `<div class="empty">${esc(emptyText)}</div>`;
    const max = Math.max(...data.map(d => d.value), 1);
    const min = Math.min(...data.map(d => d.value), 0);
    const span = Math.max(max - min, 1);
    const w = 520, padL = 36, padR = 16, padT = 18, padB = 28;
    const cw = w - padL - padR, ch = height - padT - padB;
    const pts = data.map((d, i) => {
      const x = padL + (i / (data.length - 1)) * cw;
      const y = padT + ch - ((d.value - min) / span) * ch;
      return { x, y, ...d };
    });
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const area = `${path} L${pts[pts.length - 1].x.toFixed(1)},${padT + ch} L${pts[0].x.toFixed(1)},${padT + ch} Z`;
    const dots = pts.map(p => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--swm-card)" stroke="var(--accent)" stroke-width="2.2">
        <title>${esc(p.label)}: ${p.value}${esc(unit)}</title>
      </circle>
      <text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="9.5" fill="var(--swm-muted)">${esc(p.label)}</text>
    `).join('');
    return `<svg viewBox="0 0 ${w} ${height}" style="width:100%;max-height:${height}px;display:block">
      <path d="${area}" fill="var(--accent-soft)" opacity="0.65"/>
      <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}
    </svg>`;
  }

  function radarChart(axes, currentVals, compareVals = null, { size = 320, maxVal = 10 } = {}) {
    const cx = size / 2, cy = size / 2, r = size * 0.34;
    const n = axes.length;
    const angle = i => (Math.PI * 2 * i) / n - Math.PI / 2;
    const pt = (i, val) => {
      const a = angle(i), rr = (Math.max(0, Math.min(maxVal, val)) / maxVal) * r;
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    };
    const rings = [2, 4, 6, 8, 10].map(lv => {
      const ps = axes.map((_, i) => pt(i, lv).map(v => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${ps}" fill="none" stroke="var(--swm-border)" stroke-width="1"/>`;
    }).join('');
    const spokes = axes.map((ax, i) => {
      const [x2, y2] = pt(i, maxVal);
      const [lx, ly] = pt(i, maxVal * 1.24);
      const anchor = Math.abs(lx - cx) < 12 ? 'middle' : (lx > cx ? 'start' : 'end');
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--swm-border)" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="700" fill="var(--swm-ink)">${esc(ax.label)}</text>`;
    }).join('');
    const poly = (vals, fill, stroke, dash = '') => {
      const ps = axes.map((_, i) => pt(i, vals[i] || 0).map(v => v.toFixed(1)).join(',')).join(' ');
      const dots = axes.map((_, i) => {
        const [x, y] = pt(i, vals[i] || 0);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${stroke}"><title>${esc(axes[i].label)}: ${vals[i] || 0}/10</title></circle>`;
      }).join('');
      return `<polygon points="${ps}" fill="${fill}" fill-opacity="0.28" stroke="${stroke}" stroke-width="2.2" ${dash ? `stroke-dasharray="${dash}"` : ''}/>${dots}`;
    };
    return `<svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size}px;margin:0 auto;display:block">
      ${rings}${spokes}
      ${compareVals ? poly(compareVals, '#8A5BB0', '#8A5BB0', '5,4') : ''}
      ${poly(currentVals, 'var(--accent)', 'var(--accent)')}
    </svg>`;
  }

  function heatmap(dateCounts, weeks = 20) {
    const cells = [];
    const today = new Date();
    const totalDays = weeks * 7;
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = SWM.todayKey(d);
      const c = dateCounts[key] || 0;
      const lv = c === 0 ? '' : c === 1 ? 'hm-l1' : c <= 3 ? 'hm-l2' : c <= 5 ? 'hm-l3' : 'hm-l4';
      cells.push(`<div class="hm-cell ${lv}" title="${key}: ${c} hoạt động"></div>`);
    }
    return `<div class="heatmap-wrap"><div class="heatmap-grid">${cells.join('')}</div></div>`;
  }

  window.SWMCharts = { barChart, lineChart, radarChart, heatmap };
})();
