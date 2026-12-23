/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Formatting, Privacy Masking, Escaping & Validation Helpers
   ========================================================================== */

window.SVFormat = (() => {
  const inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const inrCompactFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const usdFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const numFormatter = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4
  });

  function toNum(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(value, hide = false, compact = false) {
    if (hide) return '₹ ••••••';
    const n = toNum(value);
    return compact ? inrCompactFormatter.format(n) : inrFormatter.format(n);
  }

  function formatUSD(value, hide = false) {
    if (hide) return '$ ••••••';
    return usdFormatter.format(toNum(value));
  }

  function formatPct(value, showSign = false, digits = 2) {
    const n = toNum(value);
    const sign = showSign && n > 0 ? '+' : '';
    return `${sign}${n.toFixed(digits)}%`;
  }

  function formatQty(value) {
    return numFormatter.format(toNum(value));
  }

  function formatSignedINR(value, hide = false) {
    if (hide) return '₹ ••••••';
    const n = toNum(value);
    const prefix = n > 0 ? '▲ +' : n < 0 ? '▼ ' : '';
    return `${prefix}${inrFormatter.format(n)}`;
  }

  function formatSignedUSD(value, hide = false) {
    if (hide) return '$ ••••••';
    const n = toNum(value);
    const prefix = n > 0 ? '▲ +' : n < 0 ? '▼ ' : '';
    return `${prefix}${usdFormatter.format(n)}`;
  }

  function pnlClass(value) {
    const n = toNum(value);
    if (n > 0.004) return 'gain';
    if (n < -0.004) return 'loss';
    return 'neutral-val';
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function currentMonthISO() {
    return todayISO().slice(0, 7);
  }

  function daysUntil(isoDate) {
    if (!isoDate) return null;
    const target = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - now.getTime()) / 86400000);
  }

  function formatDateLocal(isoDate, lang = 'en', includeWeekday = false) {
    if (!isoDate) return '—';
    const parts = isoDate.split('-');
    if (parts.length < 3) return isoDate;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(d.getTime())) return isoDate;

    const i18n = window.SVI18n;
    const months = i18n.MONTHS[lang] || i18n.MONTHS.en;
    const weekdays = i18n.WEEKDAYS[lang] || i18n.WEEKDAYS.en;
    const core = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    return includeWeekday ? `${weekdays[d.getDay()]}, ${core}` : core;
  }

  function formatMonthLocal(ym, lang = 'en') {
    if (!ym || !ym.includes('-')) return ym || '—';
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m || m < 1 || m > 12) return ym;
    const months = window.SVI18n.MONTHS[lang] || window.SVI18n.MONTHS.en;
    return `${months[m - 1]} ${y}`;
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // Detects accidental plain 4-8 digit numeric PIN / OTP inside password hint fields
  function looksLikePlainPin(text) {
    if (!text) return false;
    const trimmed = String(text).trim();
    if (!trimmed) return false;
    // Exact 4 to 8 digits (with optional spaces/dashes)
    if (/^\d[\d\s-]{3,8}$/.test(trimmed) && trimmed.replace(/\D/g, '').length >= 4 && trimmed.replace(/\D/g, '').length <= 8) {
      return true;
    }
    // Contains standalone 4 or 6 digit token after pin/otp keywords or equals
    if (/(?:pin|otp|mpin|passcode|cvv)\s*[:=-]?\s*\d{3,8}/i.test(trimmed)) {
      return true;
    }
    return false;
  }

  function csvCell(val) {
    const s = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function downloadCSV(filename, headers, rows) {
    // Prefix UTF-8 BOM so Devanagari renders cleanly in Excel/LibreOffice
    const lines = [headers.map(csvCell).join(',')];
    for (const row of rows) {
      lines.push(row.map(csvCell).join(','));
    }
    downloadFile(filename, '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
  }

  return {
    toNum,
    escapeHtml,
    formatINR,
    formatUSD,
    formatPct,
    formatQty,
    formatSignedINR,
    formatSignedUSD,
    pnlClass,
    todayISO,
    currentMonthISO,
    daysUntil,
    formatDateLocal,
    formatMonthLocal,
    uid,
    looksLikePlainPin,
    downloadFile,
    downloadCSV
  };
})();
