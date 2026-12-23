/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Crisp Pure-SVG Charts (Donut Allocation & Net Worth Trend)
   Zero external charting libraries; adapts to Light/Dark & Grayscale modes.
   ========================================================================== */

window.SVCharts = (() => {
  const { formatINR, formatPct, formatDateLocal, escapeHtml } = window.SVFormat;

  function renderDonutSVG(allocation, totalAssets, hide, centerLabel) {
    const size = 240;
    const cx = 120;
    const cy = 120;
    const r = 86;
    const strokeW = 30;
    const circumference = 2 * Math.PI * r;

    const nonZero = allocation.filter((a) => a.value > 0);
    let slices = '';

    if (totalAssets <= 0 || nonZero.length === 0) {
      slices = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="${strokeW}" stroke-dasharray="6 4" opacity="0.55"/>`;
    } else {
      let offset = 0;
      for (const item of nonZero) {
        const frac = item.value / totalAssets;
        const dash = Math.max(0, frac * circumference - (nonZero.length > 1 ? 1.8 : 0));
        const gap = Math.max(0, circumference - dash);
        slices += `<circle class="donut-slice" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="${strokeW}" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${escapeHtml(item.label)}: ${escapeHtml(formatINR(item.value, hide, true))} (${formatPct(item.share)})</title></circle>`;
        offset += frac * circumference;
      }
    }

    const displayVal = hide ? '₹ ••••••' : formatShortINR(totalAssets);

    return `
      <svg class="donut-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="${escapeHtml(centerLabel)}">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg-hover)" stroke-width="${strokeW}"/>
        ${slices}
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${escapeHtml(centerLabel)}</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--text-primary)" font-size="17" font-weight="700" style="font-variant-numeric:tabular-nums">${escapeHtml(displayVal)}</text>
      </svg>
    `;
  }

  function formatShortINR(val) {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    return formatINR(val, false, true);
  }

  function renderTrendSVG(snapshots, lang, hide, emptyText) {
    if (!snapshots || snapshots.length < 2) {
      return `<div class="empty-state">${escapeHtml(emptyText)}</div>`;
    }

    const sorted = [...snapshots].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const w = 720;
    const h = 230;
    const padL = 74;
    const padR = 24;
    const padT = 22;
    const padB = 40;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const vals = sorted.map((s) => Number(s.netWorth) || 0);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const range = maxVal - minVal || Math.max(1000, Math.abs(maxVal) * 0.2);
    const yMin = minVal - range * 0.12;
    const yMax = maxVal + range * 0.12;

    const xOf = (i) => padL + (sorted.length === 1 ? innerW / 2 : (i / (sorted.length - 1)) * innerW);
    const yOf = (v) => padT + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

    let pathD = '';
    let areaD = '';
    let points = '';
    let labels = '';

    sorted.forEach((s, i) => {
      const x = xOf(i);
      const y = yOf(Number(s.netWorth) || 0);
      pathD += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
      if (i === 0) areaD = `M ${x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
      else areaD += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      if (i === sorted.length - 1) areaD += ` L ${x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

      points += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="var(--accent)" stroke="var(--bg-surface)" stroke-width="2"><title>${escapeHtml(formatDateLocal(s.date, lang))}: ${escapeHtml(formatINR(s.netWorth, hide, true))}</title></circle>`;

      const showTick = sorted.length <= 8 || i === 0 || i === sorted.length - 1 || i % Math.ceil(sorted.length / 6) === 0;
      if (showTick) {
        const shortDate = s.date ? s.date.slice(0, 7) : '';
        labels += `<text x="${x.toFixed(1)}" y="${h - 14}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">${escapeHtml(shortDate)}</text>`;
      }
    });

    // Horizontal grid lines (4)
    let grids = '';
    for (let g = 0; g <= 3; g++) {
      const gv = yMin + ((yMax - yMin) * g) / 3;
      const gy = yOf(gv);
      const lbl = hide ? '••••' : formatShortINR(gv);
      grids += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="var(--border-subtle)" stroke-dasharray="3 3"/>`;
      grids += `<text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="10" style="font-variant-numeric:tabular-nums">${escapeHtml(lbl)}</text>`;
    }

    return `
      <svg class="trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Net Worth Growth Trend">
        ${grids}
        <path d="${areaD}" fill="var(--accent)" fill-opacity="0.12"/>
        <path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
        ${points}
        ${labels}
      </svg>
    `;
  }

  return {
    renderDonutSVG,
    renderTrendSVG,
    formatShortINR
  };
})();
