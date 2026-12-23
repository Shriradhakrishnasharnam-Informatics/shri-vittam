/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Modular Tab Renderers & A4 Print Dossier Builder
   All strings strictly routed through SVI18n.t() & escaped via SVFormat.
   ========================================================================== */

window.SVRenderers = (() => {
  const {
    escapeHtml,
    formatINR,
    formatUSD,
    formatPct,
    formatQty,
    formatSignedINR,
    formatSignedUSD,
    pnlClass,
    daysUntil,
    formatDateLocal,
    formatMonthLocal,
    looksLikePlainPin,
    todayISO,
    toNum
  } = window.SVFormat;
  const { t, CLAIM_GUIDE } = window.SVI18n;

  const TRASH_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`;
  const PLUS_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
  const PRINT_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`;
  const DL_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

  function maturityBadge(isoDate, lang) {
    const d = daysUntil(isoDate);
    if (d === null) return '';
    if (d < 0) return `<span class="badge badge-negative">${escapeHtml(t('overdue', lang))}</span>`;
    if (d <= 60) return `<span class="badge badge-warning">${escapeHtml(t('dueSoon', lang, { d }))}</span>`;
    return '';
  }

  function optionsHtml(items, selected, lang, prefix = '') {
    return items.map((item) => {
      const val = typeof item === 'object' ? item.value : item;
      const lbl = typeof item === 'object' ? item.label : t(prefix + item, lang);
      return `<option value="${escapeHtml(val)}" ${String(val) === String(selected) ? 'selected' : ''}>${escapeHtml(lbl)}</option>`;
    }).join('');
  }

  /* ========================================================================
     TAB 1 — MASTER NET WORTH DASHBOARD
     ======================================================================== */
  function renderDashboard(ctx) {
    const { state, summary, lang, hide, recordCount } = ctx;
    const allocWithLabels = summary.allocation.map((a) => ({ ...a, label: t(a.key, lang) }));
    const donutSvg = window.SVCharts.renderDonutSVG(allocWithLabels, summary.totalAssets, hide, t('kpiAssets', lang));

    const savingsRateText = summary.cashflow.income > 0 ? formatPct(summary.cashflow.savingsRate, false, 1) : '—';
    const runwayText = summary.runwayMonths !== null ? `${summary.runwayMonths.toFixed(1)} ${t('monthsUnit', lang)}` : '—';

    const welcomeStrip = recordCount === 0
      ? `<div class="welcome-strip">
          <div class="welcome-strip-text">
            <h3>${escapeHtml(t('welcomeTitle', lang))}</h3>
            <p>${escapeHtml(t('welcomeBody', lang))}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-action="load-demo">${escapeHtml(t('loadDemo', lang))}</button>
          </div>
        </div>`
      : state.meta.isDemo
        ? `<div class="callout callout-warn" style="justify-content:space-between;flex-wrap:wrap;align-items:center;">
            <span><strong>${escapeHtml(t('demoBannerTitle', lang))}</strong> ${escapeHtml(t('demoBannerBody', lang))}</span>
            <button type="button" class="btn btn-danger btn-sm" data-action="open-clear-modal">${escapeHtml(t('clearAll', lang))}</button>
          </div>`
        : '';

    const idWarn = state.profile.govtIdLast4 && state.profile.govtIdLast4.replace(/\s/g, '').length > 4;

    const allocRows = allocWithLabels.map((a) => `
      <tr>
        <td><div class="asset-name-cell"><span class="chart-swatch" style="background:${a.color}"></span><span>${escapeHtml(a.label)}</span></div></td>
        <td class="num">${escapeHtml(formatINR(a.value, hide))}</td>
        <td class="num">${escapeHtml(formatPct(a.share, false, 1))}</td>
      </tr>
    `).join('');

    const physicalRows = state.physicalAssets.length === 0
      ? `<tr><td colspan="5"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.physicalAssets.map((p, idx) => `
        <tr>
          <td><input type="text" data-bind="physicalAssets.${idx}.name" value="${escapeHtml(p.name)}" placeholder="${escapeHtml(t('colAssetName', lang))}"/></td>
          <td><select data-bind="physicalAssets.${idx}.category">${optionsHtml(['gold', 'real_estate', 'cash', 'vehicle', 'other'], p.category, lang, 'cat_')}</select></td>
          <td><input type="text" data-bind="physicalAssets.${idx}.notes" value="${escapeHtml(p.notes)}" placeholder="${escapeHtml(t('colNotes', lang))}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="physicalAssets.${idx}.value" data-type="num" value="${toNum(p.value)}"/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="physicalAssets" data-index="${idx}" title="${escapeHtml(t('delete', lang))}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('dashTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('dashSubtitle', lang))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-sm" data-action="record-snapshot">${PLUS_ICON} ${escapeHtml(t('recordSnapshot', lang))}</button>
          <button type="button" class="btn btn-sm" data-action="export-json">${DL_ICON} ${escapeHtml(t('exportJson', lang))}</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="print-dossier">${PRINT_ICON} ${escapeHtml(t('printBtn', lang))}</button>
        </div>
      </div>

      ${welcomeStrip}

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('kpiAssets', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.totalAssets, hide))}</div>
          <div class="kpi-meta">${escapeHtml(`USD → INR: ₹${summary.fx.toFixed(2)}`)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('kpiLiabilities', lang))}</div>
          <div class="kpi-value ${summary.liabilitiesTotal > 0 ? 'negative' : ''}">${escapeHtml(formatINR(summary.liabilitiesTotal, hide))}</div>
          <div class="kpi-meta">${escapeHtml(String(state.liabilities.length))} ${escapeHtml(t('liabTitle', lang).split(',')[0])}</div>
        </div>
        <div class="kpi-card kpi-highlight">
          <div class="kpi-label">${escapeHtml(t('kpiNetWorth', lang))}</div>
          <div class="kpi-value ${summary.netWorth >= 0 ? 'positive' : 'negative'}">${escapeHtml(formatINR(summary.netWorth, hide))}</div>
          <div class="kpi-meta">${escapeHtml(formatDateLocal(todayISO(), lang, true))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('kpiSavingsRate', lang))}</div>
          <div class="kpi-value accent">${escapeHtml(savingsRateText)}</div>
          <div class="kpi-meta">${escapeHtml(formatMonthLocal(ctx.selectedMonth, lang))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('kpiRunway', lang))}</div>
          <div class="kpi-value">${escapeHtml(runwayText)}</div>
          <div class="kpi-meta">${escapeHtml(summary.runwayMonths !== null ? `${t('liquidLabel', lang)}: ${formatINR(summary.liquidReserve, hide, true)}` : t('noExpenseBase', lang))}</div>
        </div>
      </div>

      <div class="grid-asymmetric">
        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">${escapeHtml(t('allocationTitle', lang))}</h2>
              <p class="card-subtitle">${escapeHtml(t('allocationSubtitle', lang))}</p>
            </div>
          </div>
          <div class="card-body">
            <div class="donut-wrap">${donutSvg}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">${escapeHtml(t('colAssetClass', lang))} (1–8)</h2>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('colAssetClass', lang))}</th>
                  <th class="num">${escapeHtml(t('colValue', lang))}</th>
                  <th class="num">${escapeHtml(t('colShare', lang))}</th>
                </tr>
              </thead>
              <tbody>${allocRows}</tbody>
              <tfoot>
                <tr>
                  <td>${escapeHtml(t('colTotal', lang))}</td>
                  <td class="num">${escapeHtml(formatINR(summary.totalAssets, hide))}</td>
                  <td class="num">100.0%</td>
                </tr>
                <tr>
                  <td class="loss">${escapeHtml(t('colLiabilitiesDed', lang))}</td>
                  <td class="num loss">− ${escapeHtml(formatINR(summary.liabilitiesTotal, hide))}</td>
                  <td class="num">—</td>
                </tr>
                <tr>
                  <td>${escapeHtml(t('colNetWorthRow', lang))}</td>
                  <td class="num ${summary.netWorth >= 0 ? 'gain' : 'loss'}">${escapeHtml(formatINR(summary.netWorth, hide))}</td>
                  <td class="num">—</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('physicalTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('physicalSubtitle', lang))}</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-physical">${PLUS_ICON} ${escapeHtml(t('addPhysical', lang))}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('colAssetName', lang))}</th>
                <th>${escapeHtml(t('colCategory', lang))}</th>
                <th>${escapeHtml(t('colNotes', lang))}</th>
                <th class="num">${escapeHtml(t('colValue', lang))}</th>
                <th>${escapeHtml(t('actions', lang))}</th>
              </tr>
            </thead>
            <tbody>${physicalRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('profileTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('profileSubtitle', lang))}</p>
          </div>
        </div>
        <div class="card-body">
          <div class="form-grid">
            <div class="field">
              <label for="pf-fullName">${escapeHtml(t('fullName', lang))}</label>
              <input id="pf-fullName" type="text" data-bind="profile.fullName" value="${escapeHtml(state.profile.fullName)}"/>
            </div>
            <div class="field">
              <label for="pf-pref">${escapeHtml(t('preferredName', lang))}</label>
              <input id="pf-pref" type="text" data-bind="profile.preferredName" value="${escapeHtml(state.profile.preferredName)}"/>
            </div>
            <div class="field">
              <label for="pf-dob">${escapeHtml(t('dob', lang))}</label>
              <input id="pf-dob" type="date" data-bind="profile.dob" value="${escapeHtml(state.profile.dob)}"/>
            </div>
            <div class="field">
              <label for="pf-nom">${escapeHtml(t('primaryNominee', lang))}</label>
              <input id="pf-nom" type="text" data-bind="profile.primaryNominee" value="${escapeHtml(state.profile.primaryNominee)}"/>
            </div>
            <div class="field">
              <label for="pf-pan">${escapeHtml(t('pan', lang))}</label>
              <input id="pf-pan" type="text" data-bind="profile.pan" value="${escapeHtml(state.profile.pan)}" maxlength="12" style="text-transform:uppercase"/>
            </div>
            <div class="field">
              <label for="pf-id4">${escapeHtml(t('govtIdLast4', lang))}</label>
              <input id="pf-id4" type="text" data-bind="profile.govtIdLast4" value="${escapeHtml(state.profile.govtIdLast4)}" maxlength="4" placeholder="XXXX"/>
              ${idWarn ? `<div class="field-warning">${escapeHtml(t('idLast4Warning', lang))}</div>` : ''}
            </div>
            <div class="field">
              <label for="pf-contact">${escapeHtml(t('contact', lang))}</label>
              <input id="pf-contact" type="text" data-bind="profile.contact" value="${escapeHtml(state.profile.contact)}"/>
            </div>
            <div class="field">
              <label for="pf-rev">${escapeHtml(t('reviewDate', lang))}</label>
              <input id="pf-rev" type="date" data-bind="profile.reviewDate" value="${escapeHtml(state.profile.reviewDate)}"/>
              ${maturityBadge(state.profile.reviewDate, lang)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 2 — DAILY CASHFLOW, EXPENSE & MONTHLY BUDGET MANAGER
     ======================================================================== */
  function renderCashflow(ctx) {
    const { state, summary, lang, hide, selectedMonth, txFilters } = ctx;
    const cf = summary.cashflow;

    const expenseCats = window.SVDB.DEFAULT_CATEGORIES;
    const allCats = ['salary', 'business', 'dividend', 'gift', ...expenseCats, 'sip', 'equity', 'retirement'];

    const accountOpts = [
      { value: '', label: t('noneOptional', lang) },
      ...state.banks.map((b) => ({ value: b.id, label: b.bankName || b.accountType })),
      ...state.wallets.map((w) => ({ value: w.id, label: w.name || 'Wallet' }))
    ];

    const budgetRows = expenseCats.map((cat) => {
      const limit = toNum(state.budgets[cat]);
      const spent = toNum(cf.spentByCategory[cat]);
      const pct = limit > 0 ? (spent / limit) * 100 : 0;
      let fillClass = 'progress-info';
      let badgeHtml = `<span class="badge badge-neutral">${escapeHtml(t('statusUnset', lang))}</span>`;
      if (limit > 0) {
        if (pct >= 100) {
          fillClass = 'progress-over';
          badgeHtml = `<span class="badge badge-negative">${escapeHtml(t('statusOver', lang))} (${pct.toFixed(0)}%)</span>`;
        } else if (pct >= 80) {
          fillClass = 'progress-warn';
          badgeHtml = `<span class="badge badge-warning">${escapeHtml(t('statusWarn', lang))} (${pct.toFixed(0)}%)</span>`;
        } else {
          fillClass = 'progress-safe';
          badgeHtml = `<span class="badge badge-positive">${escapeHtml(t('statusSafe', lang))} (${pct.toFixed(0)}%)</span>`;
        }
      }
      return `
        <div class="budget-row">
          <div>
            <strong>${escapeHtml(t('cat_' + cat, lang))}</strong>
            <div class="field-hint tabular">${escapeHtml(t('budgetSpent', lang))}: ${escapeHtml(formatINR(spent, hide, true))}</div>
          </div>
          <div>
            <input type="number" step="100" min="0" class="num-input" style="width:100%;padding:5px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--bg-input)" data-bind="budgets.${cat}" data-type="num" value="${limit}" aria-label="${escapeHtml(t('cat_' + cat, lang))} ${escapeHtml(t('budgetLimit', lang))}"/>
          </div>
          <div>
            <div class="progress-track"><div class="progress-fill ${fillClass}" style="width:${Math.min(100, limit > 0 ? pct : 0).toFixed(1)}%"></div></div>
          </div>
          <div style="text-align:right">${badgeHtml}</div>
        </div>
      `;
    }).join('');

    // Filtered transactions
    const q = (txFilters.search || '').trim().toLowerCase();
    const filtered = state.transactions
      .map((tx, idx) => ({ ...tx, _idx: idx }))
      .filter((tx) => {
        if (tx.date && !tx.date.startsWith(selectedMonth)) return false;
        if (txFilters.type && txFilters.type !== 'all' && tx.type !== txFilters.type) return false;
        if (txFilters.category && txFilters.category !== 'all' && tx.category !== txFilters.category) return false;
        if (txFilters.mode && txFilters.mode !== 'all' && tx.mode !== txFilters.mode) return false;
        if (q) {
          const hay = `${tx.notes || ''} ${t('cat_' + tx.category, lang)} ${tx.category || ''} ${tx.mode || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const accNameById = {};
    state.banks.forEach((b) => { accNameById[b.id] = b.bankName; });
    state.wallets.forEach((w) => { accNameById[w.id] = w.name; });

    const txRows = filtered.length === 0
      ? `<tr><td colspan="7"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : filtered.map((tx) => {
        const typeBadge = tx.type === 'income'
          ? `<span class="badge badge-positive">${escapeHtml(t('type_income', lang))}</span>`
          : tx.type === 'investment'
            ? `<span class="badge badge-info">${escapeHtml(t('type_investment', lang))}</span>`
            : `<span class="badge badge-negative">${escapeHtml(t('type_expense', lang))}</span>`;
        const amtCls = tx.type === 'income' ? 'gain' : tx.type === 'expense' ? 'loss' : 'neutral-val';
        const sign = tx.type === 'income' ? '+ ' : tx.type === 'expense' ? '− ' : '';
        return `
          <tr>
            <td style="white-space:nowrap">${escapeHtml(formatDateLocal(tx.date, lang))}</td>
            <td>${typeBadge} ${tx.recurring ? '<span class="badge badge-gold">↻</span>' : ''}</td>
            <td>${escapeHtml(t('cat_' + tx.category, lang))}</td>
            <td>${escapeHtml(t('mode_' + tx.mode, lang))}${tx.accountId && accNameById[tx.accountId] ? `<div class="field-hint">${escapeHtml(accNameById[tx.accountId])}</div>` : ''}</td>
            <td>${escapeHtml(tx.notes || '—')}</td>
            <td class="num ${amtCls}">${escapeHtml(hide ? '₹ ••••••' : `${sign}${formatINR(tx.amount)}`)}</td>
            <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="transactions" data-index="${tx._idx}" title="${escapeHtml(t('delete', lang))}">${TRASH_ICON}</button></td>
          </tr>
        `;
      }).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('cfTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('cfSubtitle', lang))}</p>
        </div>
        <div class="page-actions">
          <label for="cf-month" style="font-size:0.82rem;font-weight:600">${escapeHtml(t('monthLabel', lang))}:</label>
          <input id="cf-month" type="month" value="${escapeHtml(selectedMonth)}" data-action-change="set-month" style="padding:6px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--bg-input)"/>
          <button type="button" class="btn btn-sm" data-action="export-tx-csv">${DL_ICON} ${escapeHtml(t('exportCsv', lang))}</button>
        </div>
      </div>

      <div class="kpi-grid kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('cfIncome', lang))}</div>
          <div class="kpi-value positive">${escapeHtml(formatINR(cf.income, hide))}</div>
          <div class="kpi-meta">${escapeHtml(formatMonthLocal(selectedMonth, lang))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('cfExpense', lang))}</div>
          <div class="kpi-value negative">${escapeHtml(formatINR(cf.expense, hide))}</div>
          <div class="kpi-meta">${escapeHtml(formatMonthLocal(selectedMonth, lang))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('cfInvest', lang))}</div>
          <div class="kpi-value accent">${escapeHtml(formatINR(cf.investment, hide))}</div>
          <div class="kpi-meta">SIP / Equity / PPF</div>
        </div>
        <div class="kpi-card kpi-highlight">
          <div class="kpi-label">${escapeHtml(t('cfNetSavings', lang))}</div>
          <div class="kpi-value ${cf.netSavings >= 0 ? 'positive' : 'negative'}">${escapeHtml(formatINR(cf.netSavings, hide))}</div>
          <div class="kpi-meta">${escapeHtml(t('kpiSavingsRate', lang))}: ${escapeHtml(cf.income > 0 ? formatPct(cf.savingsRate, false, 1) : '—')}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title">${escapeHtml(t('quickAddTitle', lang))}</h2></div>
        <div class="card-body">
          <form id="tx-add-form">
            <div class="form-grid-compact">
              <div class="field">
                <label for="tx-date">${escapeHtml(t('date', lang))}</label>
                <input id="tx-date" name="date" type="date" value="${escapeHtml(todayISO())}" required/>
              </div>
              <div class="field">
                <label for="tx-type">${escapeHtml(t('txType', lang))}</label>
                <select id="tx-type" name="type">
                  ${optionsHtml(['expense', 'income', 'investment'], 'expense', lang, 'type_')}
                </select>
              </div>
              <div class="field">
                <label for="tx-cat">${escapeHtml(t('category', lang))}</label>
                <select id="tx-cat" name="category">
                  ${optionsHtml(allCats, 'groceries', lang, 'cat_')}
                </select>
              </div>
              <div class="field">
                <label for="tx-mode">${escapeHtml(t('payMode', lang))}</label>
                <select id="tx-mode" name="mode">
                  ${optionsHtml(['upi', 'bank', 'cash', 'card'], 'upi', lang, 'mode_')}
                </select>
              </div>
              <div class="field">
                <label for="tx-acc">${escapeHtml(t('accountLink', lang))}</label>
                <select id="tx-acc" name="accountId">${optionsHtml(accountOpts, '', lang)}</select>
              </div>
              <div class="field">
                <label for="tx-amt">${escapeHtml(t('amountInr', lang))}</label>
                <input id="tx-amt" name="amount" type="number" step="0.01" min="0.01" required placeholder="0.00"/>
              </div>
              <div class="field field-span-2">
                <label for="tx-notes">${escapeHtml(t('notes', lang))}</label>
                <input id="tx-notes" name="notes" type="text" placeholder="${escapeHtml(t('notes', lang))}"/>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:12px;">
              <label class="checkbox-row"><input type="checkbox" name="recurring"/> <span>${escapeHtml(t('recurring', lang))}</span></label>
              <button type="submit" class="btn btn-primary">${PLUS_ICON} ${escapeHtml(t('addTransaction', lang))}</button>
            </div>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('budgetTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('budgetSubtitle', lang))}</p>
          </div>
        </div>
        <div class="card-body">${budgetRows}</div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('ledgerTitle', lang))} (${filtered.length})</h2>
        </div>
        <div class="card-body">
          <div class="filter-bar">
            <input type="search" id="tx-search" placeholder="${escapeHtml(t('search', lang))}" value="${escapeHtml(txFilters.search || '')}" data-filter="search"/>
            <select data-filter="type">
              <option value="all">${escapeHtml(t('filterType', lang))}</option>
              ${optionsHtml(['income', 'expense', 'investment'], txFilters.type || 'all', lang, 'type_')}
            </select>
            <select data-filter="category">
              <option value="all">${escapeHtml(t('filterCategory', lang))}</option>
              ${optionsHtml(allCats, txFilters.category || 'all', lang, 'cat_')}
            </select>
            <select data-filter="mode">
              <option value="all">${escapeHtml(t('filterMode', lang))}</option>
              ${optionsHtml(['upi', 'bank', 'cash', 'card'], txFilters.mode || 'all', lang, 'mode_')}
            </select>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('date', lang))}</th>
                  <th>${escapeHtml(t('txType', lang))}</th>
                  <th>${escapeHtml(t('category', lang))}</th>
                  <th>${escapeHtml(t('payMode', lang))}</th>
                  <th>${escapeHtml(t('notes', lang))}</th>
                  <th class="num">${escapeHtml(t('amountInr', lang))}</th>
                  <th>${escapeHtml(t('actions', lang))}</th>
                </tr>
              </thead>
              <tbody>${txRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 3 — BANKING, PPF, FDs & LIABILITIES REGISTER
     ======================================================================== */
  function renderBanking(ctx) {
    const { state, summary, lang, hide, bankFilter } = ctx;
    const accTypes = ['primary_savings', 'secondary_savings', 'ppf', 'fd', 'rd', 'other'];

    const filterPills = [
      `<button type="button" class="pill ${bankFilter === 'all' ? 'active' : ''}" data-action="set-bank-filter" data-val="all">${escapeHtml(t('all', lang))} (${state.banks.length})</button>`,
      ...accTypes.map((ty) => {
        const cnt = state.banks.filter((b) => b.accountType === ty).length;
        return `<button type="button" class="pill ${bankFilter === ty ? 'active' : ''}" data-action="set-bank-filter" data-val="${ty}">${escapeHtml(t('acc_' + ty, lang))} (${cnt})</button>`;
      })
    ].join('');

    const visibleBanks = state.banks
      .map((b, idx) => ({ ...b, _idx: idx }))
      .filter((b) => bankFilter === 'all' || b.accountType === bankFilter);

    const bankCards = visibleBanks.length === 0
      ? `<div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div>`
      : `<div class="account-cards-grid">${visibleBanks.map((b) => `
        <div class="account-card">
          <div class="account-card-head">
            <div style="display:flex;flex-direction:column;gap:4px;min-width:0;flex:1">
              <span class="badge badge-info" style="align-self:flex-start">${escapeHtml(t('acc_' + b.accountType, lang))}</span>
              ${maturityBadge(b.maturityDate, lang)}
            </div>
            <button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="banks" data-index="${b._idx}" title="${escapeHtml(t('delete', lang))}">${TRASH_ICON}</button>
          </div>
          <div class="form-grid-compact">
            <div class="field field-span-2">
              <label>${escapeHtml(t('bankName', lang))}</label>
              <input type="text" data-bind="banks.${b._idx}.bankName" value="${escapeHtml(b.bankName)}"/>
            </div>
            <div class="field">
              <label>${escapeHtml(t('accountType', lang))}</label>
              <select data-bind="banks.${b._idx}.accountType">${optionsHtml(accTypes, b.accountType, lang, 'acc_')}</select>
            </div>
            <div class="field">
              <label>${escapeHtml(t('currentValueInr', lang))}</label>
              <input type="number" step="0.01" class="num-input" data-bind="banks.${b._idx}.value" data-type="num" value="${toNum(b.value)}"/>
            </div>
            <div class="field">
              <label>${escapeHtml(t('branchIfsc', lang))}</label>
              <input type="text" data-bind="banks.${b._idx}.branchIfsc" value="${escapeHtml(b.branchIfsc)}"/>
            </div>
            <div class="field">
              <label>${escapeHtml(t('cif', lang))}</label>
              <input type="text" data-bind="banks.${b._idx}.cif" value="${escapeHtml(b.cif)}"/>
            </div>
            <div class="field">
              <label>${escapeHtml(t('interestRate', lang))}</label>
              <input type="number" step="0.01" class="num-input" data-bind="banks.${b._idx}.interestRate" data-type="num" value="${toNum(b.interestRate)}"/>
            </div>
            <div class="field">
              <label>${escapeHtml(t('maturityDate', lang))}</label>
              <input type="date" data-bind="banks.${b._idx}.maturityDate" value="${escapeHtml(b.maturityDate)}"/>
            </div>
            <div class="field field-span-2">
              <label>${escapeHtml(t('nomineeShare', lang))}</label>
              <input type="text" data-bind="banks.${b._idx}.nominee" value="${escapeHtml(b.nominee)}"/>
            </div>
          </div>
          ${b.accountType === 'ppf' ? `<div class="field-hint">${escapeHtml(t('ppfLockNote', lang))}</div>` : ''}
        </div>
      `).join('')}</div>`;

    const liabRows = state.liabilities.length === 0
      ? `<tr><td colspan="7"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.liabilities.map((l, idx) => `
        <tr>
          <td><input type="text" data-bind="liabilities.${idx}.lender" value="${escapeHtml(l.lender)}"/></td>
          <td><select data-bind="liabilities.${idx}.type">${optionsHtml(['home', 'education', 'personal', 'vehicle', 'credit_card', 'informal'], l.type, lang, 'loan_')}</select></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="liabilities.${idx}.principal" data-type="num" value="${toNum(l.principal)}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="liabilities.${idx}.interestRate" data-type="num" value="${toNum(l.interestRate)}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="liabilities.${idx}.emi" data-type="num" value="${toNum(l.emi)}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="liabilities.${idx}.balance" data-type="num" value="${toNum(l.balance)}"/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="liabilities" data-index="${idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('bankTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('bankSubtitle', lang))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="add-bank">${PLUS_ICON} ${escapeHtml(t('addBank', lang))}</button>
        </div>
      </div>

      <div class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('bankSubtotal', lang))}</div>
          <div class="kpi-value positive">${escapeHtml(formatINR(summary.bankingTotal, hide))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('liabSubtotal', lang))}</div>
          <div class="kpi-value negative">${escapeHtml(formatINR(summary.liabilitiesTotal, hide))}</div>
        </div>
        <div class="kpi-card kpi-highlight">
          <div class="kpi-label">${escapeHtml(t('netLiquid', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.bankingTotal - summary.liabilitiesTotal, hide))}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('ac_banking', lang))}</h2>
        </div>
        <div class="card-body">
          <div class="pill-group">${filterPills}</div>
          ${bankCards}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('liabTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('liabSubtitle', lang))}</p>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-action="add-liability">${PLUS_ICON} ${escapeHtml(t('addLiability', lang))}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('lender', lang))}</th>
                <th>${escapeHtml(t('loanType', lang))}</th>
                <th class="num">${escapeHtml(t('principal', lang))}</th>
                <th class="num">${escapeHtml(t('interestRate', lang))}</th>
                <th class="num">${escapeHtml(t('emi', lang))}</th>
                <th class="num">${escapeHtml(t('remainingBal', lang))}</th>
                <th>${escapeHtml(t('actions', lang))}</th>
              </tr>
            </thead>
            <tbody>${liabRows}</tbody>
            <tfoot>
              <tr>
                <td colspan="5">${escapeHtml(t('liabSubtotal', lang))}</td>
                <td class="num loss">${escapeHtml(formatINR(summary.liabilitiesTotal, hide))}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 4 — GOVT SECURITIES, RBI RETAIL DIRECT & RETIREMENT
     ======================================================================== */
  function renderGovt(ctx) {
    const { state, summary, lang, hide } = ctx;

    const secRows = state.govtSecurities.length === 0
      ? `<tr><td colspan="8"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.govtSecurities.map((g, idx) => `
        <tr>
          <td><select data-bind="govtSecurities.${idx}.type" style="min-width:155px">${optionsHtml(['sgb', 'frsb', 'gsec', 'po'], g.type, lang, 'sec_')}</select></td>
          <td><input type="text" data-bind="govtSecurities.${idx}.name" value="${escapeHtml(g.name)}" style="min-width:140px"/></td>
          <td><input type="text" data-bind="govtSecurities.${idx}.isin" value="${escapeHtml(g.isin)}" style="min-width:110px"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="govtSecurities.${idx}.grams" data-type="num" value="${toNum(g.grams)}" style="min-width:64px"/></td>
          <td><input type="text" data-bind="govtSecurities.${idx}.couponNotes" value="${escapeHtml(g.couponNotes)}"/></td>
          <td><input type="date" data-bind="govtSecurities.${idx}.maturityDate" value="${escapeHtml(g.maturityDate)}"/>${maturityBadge(g.maturityDate, lang)}</td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="govtSecurities.${idx}.value" data-type="num" value="${toNum(g.value)}"/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="govtSecurities" data-index="${idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    const retRows = state.retirementSchemes.length === 0
      ? `<tr><td colspan="4"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.retirementSchemes.map((r, idx) => `
        <tr>
          <td><input type="text" data-bind="retirementSchemes.${idx}.scheme" value="${escapeHtml(r.scheme)}"/></td>
          <td class="num"><input type="number" step="0.1" class="num-input" data-bind="retirementSchemes.${idx}.allocation" data-type="num" value="${toNum(r.allocation)}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="retirementSchemes.${idx}.value" data-type="num" value="${toNum(r.value)}"/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="retirementSchemes" data-index="${idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('govtTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('govtSubtitle', lang))}</p>
        </div>
      </div>

      <div class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('rbiSection', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.govtTotal, hide))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('retSection', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.retirementTotal, hide))}</div>
        </div>
        <div class="kpi-card kpi-highlight">
          <div class="kpi-label">${escapeHtml(t('colTotal', lang))}</div>
          <div class="kpi-value positive">${escapeHtml(formatINR(summary.govtTotal + summary.retirementTotal, hide))}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('rbiSection', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('sgbNote', lang))}</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-govt">${PLUS_ICON} ${escapeHtml(t('addGovtSec', lang))}</button>
        </div>
        <div class="card-body">
          <div class="form-grid" style="margin-bottom:14px">
            <div class="field"><label>${escapeHtml(t('rdgAccount', lang))}</label><input type="text" data-bind="rbiMeta.rdgAccount" value="${escapeHtml(state.rbiMeta.rdgAccount)}"/></div>
            <div class="field"><label>${escapeHtml(t('linkedBank', lang))}</label><input type="text" data-bind="rbiMeta.linkedBank" value="${escapeHtml(state.rbiMeta.linkedBank)}"/></div>
            <div class="field"><label>${escapeHtml(t('nominee', lang))}</label><input type="text" data-bind="rbiMeta.nominee" value="${escapeHtml(state.rbiMeta.nominee)}"/></div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('secType', lang))}</th>
                  <th>${escapeHtml(t('secName', lang))}</th>
                  <th>${escapeHtml(t('isin', lang))}</th>
                  <th class="num">${escapeHtml(t('grams', lang))}</th>
                  <th>${escapeHtml(t('couponNotes', lang))}</th>
                  <th>${escapeHtml(t('maturityDate', lang))}</th>
                  <th class="num">${escapeHtml(t('currentValueInr', lang))}</th>
                  <th>${escapeHtml(t('actions', lang))}</th>
                </tr>
              </thead>
              <tbody>${secRows}</tbody>
              <tfoot>
                <tr>
                  <td colspan="6">${escapeHtml(t('colTotal', lang))}</td>
                  <td class="num">${escapeHtml(formatINR(summary.govtTotal, hide))}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('retSection', lang))}</h2>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-ret">${PLUS_ICON} ${escapeHtml(t('addRetScheme', lang))}</button>
        </div>
        <div class="card-body">
          <div class="form-grid" style="margin-bottom:14px">
            <div class="field"><label>${escapeHtml(t('npsPran', lang))}</label><input type="text" data-bind="retirementMeta.npsPran" value="${escapeHtml(state.retirementMeta.npsPran)}"/></div>
            <div class="field"><label>${escapeHtml(t('epfUan', lang))}</label><input type="text" data-bind="retirementMeta.epfUan" value="${escapeHtml(state.retirementMeta.epfUan)}"/></div>
            <div class="field"><label>${escapeHtml(t('craPortal', lang))}</label><input type="text" data-bind="retirementMeta.portal" value="${escapeHtml(state.retirementMeta.portal)}"/></div>
            <div class="field"><label>${escapeHtml(t('invChoice', lang))}</label><input type="text" data-bind="retirementMeta.choice" value="${escapeHtml(state.retirementMeta.choice)}"/></div>
            <div class="field"><label>${escapeHtml(t('nominee', lang))}</label><input type="text" data-bind="retirementMeta.nominee" value="${escapeHtml(state.retirementMeta.nominee)}"/></div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('schemeName', lang))}</th>
                  <th class="num">${escapeHtml(t('allocationPct', lang))}</th>
                  <th class="num">${escapeHtml(t('currentValueInr', lang))}</th>
                  <th>${escapeHtml(t('actions', lang))}</th>
                </tr>
              </thead>
              <tbody>${retRows}</tbody>
              <tfoot>
                <tr>
                  <td colspan="2">${escapeHtml(t('colTotal', lang))}</td>
                  <td class="num">${escapeHtml(formatINR(summary.retirementTotal, hide))}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 5 — MUTUAL FUNDS, INDIAN STOCKS & GLOBAL / GIFT CITY
     ======================================================================== */
  function renderInvestments(ctx) {
    const { state, summary, lang, hide } = ctx;
    const fx = summary.fx;

    const mfRows = state.mutualFunds.length === 0
      ? `<tr><td colspan="11"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.mutualFunds.map((m, idx) => {
        const inv = toNum(m.invested);
        const cur = toNum(m.currentValue);
        const pnl = cur - inv;
        const pct = inv > 0 ? (pnl / inv) * 100 : 0;
        return `
          <tr>
            <td><input type="text" data-bind="mutualFunds.${idx}.amc" value="${escapeHtml(m.amc)}" style="min-width:165px"/></td>
            <td><select data-bind="mutualFunds.${idx}.rta">${optionsHtml([{ value: 'CAMS', label: 'CAMS' }, { value: 'KFintech', label: 'KFintech' }, { value: 'MFCentral', label: 'MFCentral' }], m.rta, lang)}</select></td>
            <td><input type="text" data-bind="mutualFunds.${idx}.folio" value="${escapeHtml(m.folio)}" style="min-width:95px"/></td>
            <td><input type="text" data-bind="mutualFunds.${idx}.plan" value="${escapeHtml(m.plan)}" style="min-width:100px"/></td>
            <td class="num"><input type="number" step="0.001" class="num-input" data-bind="mutualFunds.${idx}.units" data-type="num" value="${toNum(m.units)}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="mutualFunds.${idx}.invested" data-type="num" value="${inv}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="mutualFunds.${idx}.currentValue" data-type="num" value="${cur}"/></td>
            <td class="num ${pnlClass(pnl)}">${escapeHtml(formatSignedINR(pnl, hide))}</td>
            <td class="num ${pnlClass(pnl)}">${escapeHtml(formatPct(pct, true, 1))}</td>
            <td style="text-align:center">
              <div style="display:flex;flex-direction:column;gap:3px;align-items:center">
                <input type="checkbox" data-bind="mutualFunds.${idx}.digilocker" data-type="bool" ${m.digilocker ? 'checked' : ''} title="${escapeHtml(t('digilocker', lang))}"/>
                <input type="text" data-bind="mutualFunds.${idx}.tag" value="${escapeHtml(m.tag)}" placeholder="Tag" style="min-width:65px;font-size:0.74rem;padding:2px 4px"/>
              </div>
            </td>
            <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="mutualFunds" data-index="${idx}">${TRASH_ICON}</button></td>
          </tr>
        `;
      }).join('');

    const stockRows = state.indianStocks.length === 0
      ? `<tr><td colspan="9"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.indianStocks.map((st, idx) => {
        const qty = toNum(st.qty);
        const avg = toNum(st.avgPrice);
        const curP = toNum(st.currentPrice);
        const inv = qty * avg;
        const cur = qty * curP;
        const pnl = cur - inv;
        const pct = inv > 0 ? (pnl / inv) * 100 : 0;
        return `
          <tr>
            <td><input type="text" data-bind="indianStocks.${idx}.ticker" value="${escapeHtml(st.ticker)}" style="min-width:95px;text-transform:uppercase;font-weight:700"/></td>
            <td class="num"><input type="number" step="1" class="num-input" data-bind="indianStocks.${idx}.qty" data-type="num" value="${qty}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="indianStocks.${idx}.avgPrice" data-type="num" value="${avg}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="indianStocks.${idx}.currentPrice" data-type="num" value="${curP}"/></td>
            <td class="num">${escapeHtml(formatINR(inv, hide))}</td>
            <td class="num"><strong>${escapeHtml(formatINR(cur, hide))}</strong></td>
            <td class="num ${pnlClass(pnl)}">${escapeHtml(formatSignedINR(pnl, hide))}</td>
            <td class="num ${pnlClass(pnl)}">${escapeHtml(formatPct(pct, true, 1))}</td>
            <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="indianStocks" data-index="${idx}">${TRASH_ICON}</button></td>
          </tr>
        `;
      }).join('');

    const globalRows = state.globalStocks.length === 0
      ? `<tr><td colspan="10"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.globalStocks.map((gl, idx) => {
        const qty = toNum(gl.qty);
        const avg = toNum(gl.avgPriceUsd);
        const curP = toNum(gl.currentPriceUsd);
        const invUsd = qty * avg;
        const curUsd = qty * curP;
        const pnlUsd = curUsd - invUsd;
        const pct = invUsd > 0 ? (pnlUsd / invUsd) * 100 : 0;
        const curInr = curUsd * fx;
        return `
          <tr>
            <td><input type="text" data-bind="globalStocks.${idx}.ticker" value="${escapeHtml(gl.ticker)}" style="min-width:85px;text-transform:uppercase;font-weight:700"/></td>
            <td class="num"><input type="number" step="0.0001" class="num-input" data-bind="globalStocks.${idx}.qty" data-type="num" value="${qty}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="globalStocks.${idx}.avgPriceUsd" data-type="num" value="${avg}"/></td>
            <td class="num"><input type="number" step="0.01" class="num-input" data-bind="globalStocks.${idx}.currentPriceUsd" data-type="num" value="${curP}"/></td>
            <td class="num">${escapeHtml(formatUSD(invUsd, hide))}</td>
            <td class="num"><strong>${escapeHtml(formatUSD(curUsd, hide))}</strong></td>
            <td class="num ${pnlClass(pnlUsd)}">${escapeHtml(formatSignedUSD(pnlUsd, hide))}</td>
            <td class="num ${pnlClass(pnlUsd)}">${escapeHtml(formatPct(pct, true, 1))}</td>
            <td class="num"><strong>${escapeHtml(formatINR(curInr, hide))}</strong></td>
            <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="globalStocks" data-index="${idx}">${TRASH_ICON}</button></td>
          </tr>
        `;
      }).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('invTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('invSubtitle', lang))}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-sm" data-action="export-holdings-csv">${DL_ICON} ${escapeHtml(t('exportHoldingsCsv', lang))}</button>
        </div>
      </div>

      <div class="kpi-grid kpi-grid-3">
        <div class="kpi-card kpi-highlight">
          <div class="kpi-label">${escapeHtml(t('invCombined', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.combinedTotalValue, hide))}</div>
          <div class="kpi-meta">MF + Demat + Global (INR)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('invCost', lang))}</div>
          <div class="kpi-value">${escapeHtml(formatINR(summary.combinedInvested, hide))}</div>
          <div class="kpi-meta">USD → INR: ₹${fx.toFixed(2)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${escapeHtml(t('invPnl', lang))}</div>
          <div class="kpi-value ${summary.combinedPnl >= 0 ? 'positive' : 'negative'}">${escapeHtml(formatSignedINR(summary.combinedPnl, hide))}</div>
          <div class="kpi-meta ${pnlClass(summary.combinedPnl)}">${escapeHtml(formatPct(summary.combinedReturnPct, true, 2))}</div>
        </div>
      </div>

      <!-- Direct / SOA Mutual Funds -->
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('mfSection', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(formatINR(summary.mfCurrent, hide))} • <span class="${pnlClass(summary.mfPnl)}">${escapeHtml(formatSignedINR(summary.mfPnl, hide))} (${formatPct(summary.mfReturnPct, true, 1)})</span></p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-mf">${PLUS_ICON} ${escapeHtml(t('addMf', lang))}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('amcName', lang))}</th>
                <th>RTA</th>
                <th>${escapeHtml(t('folioNo', lang))}</th>
                <th>${escapeHtml(t('planOpt', lang))}</th>
                <th class="num">${escapeHtml(t('units', lang))}</th>
                <th class="num">${escapeHtml(t('investedInr', lang))}</th>
                <th class="num">${escapeHtml(t('currentValueInr', lang))}</th>
                <th class="num">${escapeHtml(t('pnlInr', lang))}</th>
                <th class="num">${escapeHtml(t('returnPct', lang))}</th>
                <th style="text-align:center">${escapeHtml(t('digilocker', lang))} / Tag</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${mfRows}</tbody>
            <tfoot>
              <tr>
                <td colspan="5">${escapeHtml(t('colTotal', lang))}</td>
                <td class="num">${escapeHtml(formatINR(summary.mfInvested, hide))}</td>
                <td class="num">${escapeHtml(formatINR(summary.mfCurrent, hide))}</td>
                <td class="num ${pnlClass(summary.mfPnl)}">${escapeHtml(formatSignedINR(summary.mfPnl, hide))}</td>
                <td class="num ${pnlClass(summary.mfPnl)}">${escapeHtml(formatPct(summary.mfReturnPct, true, 1))}</td>
                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Indian Equities & Demat -->
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('eqSection', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(formatINR(summary.equitiesTotal, hide))} • <span class="${pnlClass(summary.stockPnl)}">${escapeHtml(formatSignedINR(summary.stockPnl, hide))} (${formatPct(summary.stockReturnPct, true, 1)})</span></p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-stock">${PLUS_ICON} ${escapeHtml(t('addStock', lang))}</button>
        </div>
        <div class="card-body">
          <div class="form-grid" style="margin-bottom:14px">
            <div class="field"><label>${escapeHtml(t('brokerName', lang))}</label><input type="text" data-bind="dematMeta.brokerName" value="${escapeHtml(state.dematMeta.brokerName)}"/></div>
            <div class="field"><label>${escapeHtml(t('clientCode', lang))}</label><input type="text" data-bind="dematMeta.clientCode" value="${escapeHtml(state.dematMeta.clientCode)}"/></div>
            <div class="field"><label>${escapeHtml(t('boId', lang))}</label><input type="text" data-bind="dematMeta.boId" value="${escapeHtml(state.dematMeta.boId)}"/></div>
            <div class="field"><label>${escapeHtml(t('depository', lang))}</label><select data-bind="dematMeta.depository">${optionsHtml([{ value: 'CDSL', label: 'CDSL' }, { value: 'NSDL', label: 'NSDL' }], state.dematMeta.depository, lang)}</select></div>
            <div class="field"><label>${escapeHtml(t('dematEtf', lang))}</label><input type="number" step="0.01" class="num-input" data-bind="dematMeta.dematEtfValue" data-type="num" value="${toNum(state.dematMeta.dematEtfValue)}"/></div>
            <div class="field"><label>${escapeHtml(t('tradingCash', lang))}</label><input type="number" step="0.01" class="num-input" data-bind="dematMeta.tradingCash" data-type="num" value="${toNum(state.dematMeta.tradingCash)}"/></div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('ticker', lang))}</th>
                  <th class="num">${escapeHtml(t('qty', lang))}</th>
                  <th class="num">${escapeHtml(t('avgBuyInr', lang))}</th>
                  <th class="num">${escapeHtml(t('currPriceInr', lang))}</th>
                  <th class="num">${escapeHtml(t('investedShort', lang))} (₹)</th>
                  <th class="num">${escapeHtml(t('currValShort', lang))} (₹)</th>
                  <th class="num">${escapeHtml(t('pnlInr', lang))}</th>
                  <th class="num">${escapeHtml(t('returnPct', lang))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${stockRows}</tbody>
              <tfoot>
                <tr>
                  <td colspan="4">${escapeHtml(t('colTotal', lang))} (Stocks + ETFs + Cash)</td>
                  <td class="num">${escapeHtml(formatINR(summary.stockInvested, hide))}</td>
                  <td class="num">${escapeHtml(formatINR(summary.equitiesTotal, hide))}</td>
                  <td class="num ${pnlClass(summary.stockPnl)}">${escapeHtml(formatSignedINR(summary.stockPnl, hide))}</td>
                  <td class="num ${pnlClass(summary.stockPnl)}">${escapeHtml(formatPct(summary.stockReturnPct, true, 1))}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <!-- International / GIFT City -->
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('glSection', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(formatUSD(summary.globalTotalUsd, hide))} = <strong>${escapeHtml(formatINR(summary.globalTotalInr, hide))}</strong></p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-global">${PLUS_ICON} ${escapeHtml(t('addGlobalStock', lang))}</button>
        </div>
        <div class="card-body">
          <div class="fx-bar">
            <label for="master-fx-rate">🌐 ${escapeHtml(t('fxRateLabel', lang))}</label>
            <input id="master-fx-rate" type="number" step="0.01" min="1" data-bind="meta.usdToInr" data-type="num" value="${fx}"/>
            <span class="field-hint">${escapeHtml(t('fxRateHint', lang))}</span>
          </div>
          <div class="form-grid" style="margin-bottom:14px">
            <div class="field"><label>${escapeHtml(t('glPlatform', lang))}</label><input type="text" data-bind="globalMeta.platform" value="${escapeHtml(state.globalMeta.platform)}"/></div>
            <div class="field"><label>${escapeHtml(t('glAccountId', lang))}</label><input type="text" data-bind="globalMeta.accountId" value="${escapeHtml(state.globalMeta.accountId)}"/></div>
            <div class="field"><label>${escapeHtml(t('lrsBank', lang))}</label><input type="text" data-bind="globalMeta.lrsBank" value="${escapeHtml(state.globalMeta.lrsBank)}"/></div>
            <div class="field">
              <label>${escapeHtml(t('foreignCashUsd', lang))}</label>
              <input type="number" step="0.01" class="num-input" data-bind="globalMeta.foreignCashUsd" data-type="num" value="${toNum(state.globalMeta.foreignCashUsd)}"/>
              <div class="field-hint tabular">${escapeHtml(t('foreignCashInr', lang))}: ${escapeHtml(formatINR(summary.foreignCashUsd * fx, hide))}</div>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('ticker', lang))}</th>
                  <th class="num">${escapeHtml(t('qty', lang))}</th>
                  <th class="num">${escapeHtml(t('avgBuyUsd', lang))}</th>
                  <th class="num">${escapeHtml(t('currPriceUsd', lang))}</th>
                  <th class="num">${escapeHtml(t('investedShort', lang))} ($)</th>
                  <th class="num">${escapeHtml(t('currValShort', lang))} ($)</th>
                  <th class="num">P&amp;L ($)</th>
                  <th class="num">${escapeHtml(t('returnPct', lang))}</th>
                  <th class="num">${escapeHtml(t('autoInr', lang))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${globalRows}</tbody>
              <tfoot>
                <tr>
                  <td colspan="4">${escapeHtml(t('colTotal', lang))} (+ Cash $)</td>
                  <td class="num">${escapeHtml(formatUSD(summary.globalInvestedUsd, hide))}</td>
                  <td class="num">${escapeHtml(formatUSD(summary.globalTotalUsd, hide))}</td>
                  <td class="num ${pnlClass(summary.globalPnlUsd)}">${escapeHtml(formatSignedUSD(summary.globalPnlUsd, hide))}</td>
                  <td class="num ${pnlClass(summary.globalPnlUsd)}">${escapeHtml(formatPct(summary.globalReturnPct, true, 1))}</td>
                  <td class="num">${escapeHtml(formatINR(summary.globalTotalInr, hide))}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 6 — DIGITAL WALLETS, INSURANCE VAULT & FINANCIAL CALCULATORS
     ======================================================================== */
  function renderWalletsAndCalc(ctx) {
    const { state, summary, lang, hide, calcState } = ctx;

    const walletRows = state.wallets.length === 0
      ? `<tr><td colspan="7"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.wallets.map((w, idx) => `
        <tr>
          <td><input type="text" data-bind="wallets.${idx}.name" value="${escapeHtml(w.name)}"/></td>
          <td><input type="text" data-bind="wallets.${idx}.handle" value="${escapeHtml(w.handle)}"/></td>
          <td><input type="text" data-bind="wallets.${idx}.linkedBank" value="${escapeHtml(w.linkedBank)}"/></td>
          <td><input type="text" data-bind="wallets.${idx}.notes" value="${escapeHtml(w.notes)}"/></td>
          <td style="text-align:center"><input type="checkbox" data-bind="wallets.${idx}.directBank" data-type="bool" ${w.directBank ? 'checked' : ''} title="${escapeHtml(t('directBankLinked', lang))}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="wallets.${idx}.balance" data-type="num" value="${toNum(w.balance)}" ${w.directBank ? 'style="opacity:0.55"' : ''}/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="wallets" data-index="${idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    const insRows = state.insurance.length === 0
      ? `<tr><td colspan="8"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.insurance.map((ins, idx) => `
        <tr>
          <td><input type="text" data-bind="insurance.${idx}.insurer" value="${escapeHtml(ins.insurer)}"/></td>
          <td><input type="text" data-bind="insurance.${idx}.policyNo" value="${escapeHtml(ins.policyNo)}"/></td>
          <td><select data-bind="insurance.${idx}.type">${optionsHtml(['term', 'health', 'critical', 'motor'], ins.type, lang, 'pol_')}</select></td>
          <td class="num"><input type="number" step="1" class="num-input" data-bind="insurance.${idx}.sumAssured" data-type="num" value="${toNum(ins.sumAssured)}"/></td>
          <td class="num"><input type="number" step="0.01" class="num-input" data-bind="insurance.${idx}.premium" data-type="num" value="${toNum(ins.premium)}"/></td>
          <td><input type="date" data-bind="insurance.${idx}.renewalDate" value="${escapeHtml(ins.renewalDate)}"/>${maturityBadge(ins.renewalDate, lang)}</td>
          <td><input type="text" data-bind="insurance.${idx}.nominee" value="${escapeHtml(ins.nominee)}"/></td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="insurance" data-index="${idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    // Calculator panel
    const activeCalc = calcState.active || 'sip';
    const calcTabs = ['sip', 'ppf', 'fdrd', 'emi', 'ef'].map((c) => `
      <button type="button" class="pill ${activeCalc === c ? 'active' : ''}" data-action="set-calc" data-val="${c}">${escapeHtml(t('calc_' + c, lang))}</button>
    `).join('');

    const calcBody = renderCalculatorBody(activeCalc, calcState, lang, hide);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('walTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('walSubtitle', lang))}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('walSection', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(formatINR(summary.walletsTotal, hide))}</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-wallet">${PLUS_ICON} ${escapeHtml(t('addWallet', lang))}</button>
        </div>
        <div class="card-body">
          <div class="callout callout-warn"><span>${escapeHtml(t('walDoubleCountNote', lang))}</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('walName', lang))}</th>
                  <th>${escapeHtml(t('walHandle', lang))}</th>
                  <th>${escapeHtml(t('linkedBank', lang))}</th>
                  <th>${escapeHtml(t('notes', lang))}</th>
                  <th style="text-align:center">${escapeHtml(t('directBankLinked', lang))}</th>
                  <th class="num">${escapeHtml(t('storedBalInr', lang))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${walletRows}</tbody>
              <tfoot>
                <tr>
                  <td colspan="5">${escapeHtml(t('colTotal', lang))} (Stored Balances Only)</td>
                  <td class="num">${escapeHtml(formatINR(summary.walletsTotal, hide))}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('insSection', lang))}</h2>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-insurance">${PLUS_ICON} ${escapeHtml(t('addPolicy', lang))}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('insurer', lang))}</th>
                <th>${escapeHtml(t('policyNo', lang))}</th>
                <th>${escapeHtml(t('policyType', lang))}</th>
                <th class="num">${escapeHtml(t('sumAssured', lang))}</th>
                <th class="num">${escapeHtml(t('annualPremium', lang))}</th>
                <th>${escapeHtml(t('renewalDate', lang))}</th>
                <th>${escapeHtml(t('nominee', lang))}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${insRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('calcSection', lang))}</h2>
        </div>
        <div class="card-body">
          <div class="pill-group">${calcTabs}</div>
          <div id="calc-body">${calcBody}</div>
        </div>
      </div>
    `;
  }

  function renderCalculatorBody(active, cs, lang, hide) {
    const C = window.SVCalc;
    if (active === 'sip') {
      const r = C.calcSIP(cs.sip);
      const pA = r.maturity > 0 ? (r.invested / r.maturity) * 100 : 50;
      return `
        <div class="grid-2">
          <div class="form-grid">
            <div class="field"><label>${escapeHtml(t('calcMonthlySip', lang))}</label><input type="number" step="500" min="100" data-calc="sip.monthly" value="${cs.sip.monthly}"/></div>
            <div class="field"><label>${escapeHtml(t('calcStepUp', lang))}</label><input type="number" step="1" min="0" max="50" data-calc="sip.stepUpPct" value="${cs.sip.stepUpPct}"/></div>
            <div class="field"><label>${escapeHtml(t('calcExpReturn', lang))}</label><input type="number" step="0.1" min="0" max="40" data-calc="sip.annualRatePct" value="${cs.sip.annualRatePct}"/></div>
            <div class="field"><label>${escapeHtml(t('calcTenure', lang))}</label><input type="number" step="1" min="1" max="50" data-calc="sip.years" value="${cs.sip.years}"/></div>
          </div>
          <div class="calc-result-box">
            <div class="calc-stat-row"><span>${escapeHtml(t('calcTotalInvested', lang))}</span><strong class="tabular">${escapeHtml(formatINR(r.invested, hide, true))}</strong></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcWealthGain', lang))}</span><strong class="tabular gain">${escapeHtml(formatINR(r.gain, hide, true))}</strong></div>
            <div class="split-bar"><div class="split-bar-a" style="width:${pA.toFixed(1)}%"></div><div class="split-bar-b" style="width:${(100 - pA).toFixed(1)}%"></div></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcMaturityVal', lang))}</span><strong class="big tabular">${escapeHtml(formatINR(r.maturity, hide, true))}</strong></div>
          </div>
        </div>`;
    }
    if (active === 'ppf') {
      const r = C.calcPPF(cs.ppf);
      const pA = r.maturity > 0 ? (r.invested / r.maturity) * 100 : 50;
      return `
        <div class="grid-2">
          <div class="form-grid">
            <div class="field"><label>${escapeHtml(t('calcAnnualDeposit', lang))}</label><input type="number" step="5000" min="500" max="150000" data-calc="ppf.annualDeposit" value="${cs.ppf.annualDeposit}"/></div>
            <div class="field"><label>${escapeHtml(t('calcRatePct', lang))}</label><input type="number" step="0.1" min="1" max="15" data-calc="ppf.annualRatePct" value="${cs.ppf.annualRatePct}"/></div>
            <div class="field"><label>${escapeHtml(t('calcTenure', lang))}</label><input type="number" step="5" min="15" max="40" data-calc="ppf.years" value="${cs.ppf.years}"/></div>
          </div>
          <div class="calc-result-box">
            <div class="calc-stat-row"><span>${escapeHtml(t('calcTotalInvested', lang))}</span><strong class="tabular">${escapeHtml(formatINR(r.invested, hide, true))}</strong></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcInterestEarned', lang))}</span><strong class="tabular gain">${escapeHtml(formatINR(r.interest, hide, true))}</strong></div>
            <div class="split-bar"><div class="split-bar-a" style="width:${pA.toFixed(1)}%"></div><div class="split-bar-b" style="width:${(100 - pA).toFixed(1)}%"></div></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcMaturityVal', lang))}</span><strong class="big tabular">${escapeHtml(formatINR(r.maturity, hide, true))}</strong></div>
          </div>
        </div>`;
    }
    if (active === 'fdrd') {
      const r = C.calcFDRD(cs.fdrd);
      const pA = r.maturity > 0 ? (r.invested / r.maturity) * 100 : 50;
      return `
        <div class="grid-2">
          <div class="form-grid">
            <div class="field"><label>${escapeHtml(t('calcDepositMode', lang))}</label>
              <select data-calc="fdrd.mode">
                <option value="fd" ${cs.fdrd.mode === 'fd' ? 'selected' : ''}>${escapeHtml(t('calcFD', lang))}</option>
                <option value="rd" ${cs.fdrd.mode === 'rd' ? 'selected' : ''}>${escapeHtml(t('calcRD', lang))}</option>
              </select>
            </div>
            <div class="field"><label>${escapeHtml(t('calcPrincipal', lang))}</label><input type="number" step="1000" min="500" data-calc="fdrd.amount" value="${cs.fdrd.amount}"/></div>
            <div class="field"><label>${escapeHtml(t('calcRatePct', lang))}</label><input type="number" step="0.05" min="1" max="20" data-calc="fdrd.annualRatePct" value="${cs.fdrd.annualRatePct}"/></div>
            <div class="field"><label>${escapeHtml(t('calcTenure', lang))}</label><input type="number" step="0.5" min="0.5" max="30" data-calc="fdrd.years" value="${cs.fdrd.years}"/></div>
            <div class="field"><label>${escapeHtml(t('calcCompounding', lang))}</label>
              <select data-calc="fdrd.compounding">
                <option value="quarterly" ${cs.fdrd.compounding === 'quarterly' ? 'selected' : ''}>${escapeHtml(t('compQuarterly', lang))}</option>
                <option value="monthly" ${cs.fdrd.compounding === 'monthly' ? 'selected' : ''}>${escapeHtml(t('compMonthly', lang))}</option>
                <option value="yearly" ${cs.fdrd.compounding === 'yearly' ? 'selected' : ''}>${escapeHtml(t('compYearly', lang))}</option>
              </select>
            </div>
          </div>
          <div class="calc-result-box">
            <div class="calc-stat-row"><span>${escapeHtml(t('calcTotalInvested', lang))}</span><strong class="tabular">${escapeHtml(formatINR(r.invested, hide, true))}</strong></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcInterestEarned', lang))}</span><strong class="tabular gain">${escapeHtml(formatINR(r.interest, hide, true))}</strong></div>
            <div class="split-bar"><div class="split-bar-a" style="width:${pA.toFixed(1)}%"></div><div class="split-bar-b" style="width:${(100 - pA).toFixed(1)}%"></div></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcMaturityVal', lang))}</span><strong class="big tabular">${escapeHtml(formatINR(r.maturity, hide, true))}</strong></div>
          </div>
        </div>`;
    }
    if (active === 'emi') {
      const r = C.calcEMI(cs.emi);
      const pA = r.totalPayment > 0 ? (r.principal / r.totalPayment) * 100 : 50;
      return `
        <div class="grid-2">
          <div class="form-grid">
            <div class="field"><label>${escapeHtml(t('calcLoanAmt', lang))}</label><input type="number" step="50000" min="1000" data-calc="emi.loanAmount" value="${cs.emi.loanAmount}"/></div>
            <div class="field"><label>${escapeHtml(t('calcRatePct', lang))}</label><input type="number" step="0.05" min="0" max="35" data-calc="emi.annualRatePct" value="${cs.emi.annualRatePct}"/></div>
            <div class="field"><label>${escapeHtml(t('calcTenure', lang))}</label><input type="number" step="1" min="1" max="40" data-calc="emi.years" value="${cs.emi.years}"/></div>
          </div>
          <div class="calc-result-box">
            <div class="calc-stat-row"><span>${escapeHtml(t('calcMonthlyEmi', lang))}</span><strong class="big tabular">${escapeHtml(formatINR(r.emi, hide, true))}</strong></div>
            <div class="split-bar"><div class="split-bar-a" style="width:${pA.toFixed(1)}%"></div><div class="split-bar-b" style="width:${(100 - pA).toFixed(1)}%"></div></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcTotalInterest', lang))}</span><strong class="tabular loss">${escapeHtml(formatINR(r.totalInterest, hide, true))}</strong></div>
            <div class="calc-stat-row"><span>${escapeHtml(t('calcTotalPayment', lang))}</span><strong class="tabular">${escapeHtml(formatINR(r.totalPayment, hide, true))}</strong></div>
          </div>
        </div>`;
    }
    // Emergency fund
    const r = C.calcEmergencyFund(cs.ef);
    return `
      <div class="grid-2">
        <div class="form-grid">
          <div class="field"><label>${escapeHtml(t('calcMonthlyEss', lang))}</label><input type="number" step="1000" min="1000" data-calc="ef.monthlyEssential" value="${cs.ef.monthlyEssential}"/></div>
          <div class="field"><label>${escapeHtml(t('calcTargetMonths', lang))}</label><input type="number" step="1" min="1" max="36" data-calc="ef.targetMonths" value="${cs.ef.targetMonths}"/></div>
          <div class="field"><label>${escapeHtml(t('calcCurrentLiquid', lang))}</label><input type="number" step="5000" min="0" data-calc="ef.currentLiquid" value="${cs.ef.currentLiquid}"/></div>
        </div>
        <div class="calc-result-box">
          <div class="calc-stat-row"><span>${escapeHtml(t('calcTargetFund', lang))}</span><strong class="big tabular">${escapeHtml(formatINR(r.target, hide, true))}</strong></div>
          <div class="progress-track" style="height:14px"><div class="progress-fill ${r.rawPct >= 100 ? 'progress-safe' : r.rawPct >= 60 ? 'progress-warn' : 'progress-over'}" style="width:${r.readiness.toFixed(1)}%"></div></div>
          <div class="calc-stat-row"><span>${escapeHtml(t('calcGap', lang))}</span><strong class="tabular ${r.gap >= 0 ? 'gain' : 'loss'}">${escapeHtml(formatSignedINR(r.gap, hide))}</strong></div>
          <div class="calc-stat-row"><span>${escapeHtml(t('calcReadiness', lang))}</span><strong class="tabular">${escapeHtml(formatPct(r.rawPct, false, 0))}</strong></div>
        </div>
      </div>`;
  }

  /* ========================================================================
     TAB 7 — FAMILY LEGACY DOSSIER, NOMINEE CLAIM GUIDE & RECOVERY HINTS
     ======================================================================== */
  function renderLegacy(ctx) {
    const { state, lang, hide } = ctx;
    const docCats = ['identity', 'legal', 'bank', 'rbi_nps', 'insurance', 'global', 'trusted', 'custom'];

    const docRows = state.docMap.map((d, idx) => `
      <tr>
        <td><select data-bind="docMap.${idx}.category">${optionsHtml(docCats, d.category, lang, 'doc_')}</select></td>
        <td><input type="text" data-bind="docMap.${idx}.location" value="${escapeHtml(d.location)}"/></td>
        <td><input type="text" data-bind="docMap.${idx}.digitalPath" value="${escapeHtml(d.digitalPath)}"/></td>
        <td><input type="text" data-bind="docMap.${idx}.notes" value="${escapeHtml(d.notes)}"/></td>
        <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="docMap" data-index="${idx}">${TRASH_ICON}</button></td>
      </tr>
    `).join('');

    const guideCards = (CLAIM_GUIDE[lang] || CLAIM_GUIDE.en).map((g, i) => `
      <div class="claim-card">
        <div class="claim-card-head">
          <span class="claim-card-num">${i + 1}</span>
          <h3 class="claim-card-title">${escapeHtml(g.title)}</h3>
        </div>
        <p class="claim-card-body">${escapeHtml(g.body)}</p>
        <div class="claim-card-meta">${escapeHtml(g.meta)}</div>
      </div>
    `).join('');

    const trendSvg = window.SVCharts.renderTrendSVG(state.snapshots, lang, hide, t('noSnapshotsYet', lang));

    const snapRows = state.snapshots.length === 0
      ? `<tr><td colspan="7"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : [...state.snapshots].map((s, idx) => ({ ...s, _idx: idx })).reverse().map((s) => `
        <tr>
          <td style="white-space:nowrap">${escapeHtml(formatDateLocal(s.date, lang))}</td>
          <td class="num">${escapeHtml(formatINR(s.assets, hide))}</td>
          <td class="num loss">${escapeHtml(formatINR(s.liabilities, hide))}</td>
          <td class="num"><strong>${escapeHtml(formatINR(s.netWorth, hide))}</strong></td>
          <td class="num">${toNum(s.usdToInr).toFixed(2)}</td>
          <td>${escapeHtml(s.notes || '—')}</td>
          <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="snapshots" data-index="${s._idx}">${TRASH_ICON}</button></td>
        </tr>
      `).join('');

    const hintRows = state.hintMatrix.length === 0
      ? `<tr><td colspan="6"><div class="empty-state">${escapeHtml(t('emptyHint', lang))}</div></td></tr>`
      : state.hintMatrix.map((h, idx) => {
        const warnLogin = looksLikePlainPin(h.loginHint);
        const warnTxn = looksLikePlainPin(h.txnHint);
        return `
          <tr>
            <td><input type="text" data-bind="hintMatrix.${idx}.portal" value="${escapeHtml(h.portal)}"/></td>
            <td><input type="text" data-bind="hintMatrix.${idx}.userHint" value="${escapeHtml(h.userHint)}"/></td>
            <td>
              <input type="text" data-bind="hintMatrix.${idx}.loginHint" value="${escapeHtml(h.loginHint)}" ${warnLogin ? 'style="border-color:var(--negative)"' : ''}/>
              ${warnLogin ? `<div class="field-warning">${escapeHtml(t('pinWarning', lang))}</div>` : ''}
            </td>
            <td>
              <input type="text" data-bind="hintMatrix.${idx}.txnHint" value="${escapeHtml(h.txnHint)}" ${warnTxn ? 'style="border-color:var(--negative)"' : ''}/>
              ${warnTxn ? `<div class="field-warning">${escapeHtml(t('pinWarning', lang))}</div>` : ''}
            </td>
            <td><input type="text" data-bind="hintMatrix.${idx}.otpInfo" value="${escapeHtml(h.otpInfo)}"/></td>
            <td><button type="button" class="btn btn-xs btn-danger" data-action="del-item" data-list="hintMatrix" data-index="${idx}">${TRASH_ICON}</button></td>
          </tr>
        `;
      }).join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('legTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('legSubtitle', lang))}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('docMapTitle', lang))}</h2>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-doc">${PLUS_ICON} ${escapeHtml(t('addDocRow', lang))}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('docCat', lang))}</th>
                <th>${escapeHtml(t('docLoc', lang))}</th>
                <th>${escapeHtml(t('docDigital', lang))}</th>
                <th>${escapeHtml(t('notes', lang))}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${docRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('claimGuideTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('claimGuideSubtitle', lang))}</p>
          </div>
        </div>
        <div class="card-body">
          <div class="claim-grid">${guideCards}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('snapTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('snapSubtitle', lang))}</p>
          </div>
          <div class="page-actions">
            <input type="text" id="snap-notes-input" placeholder="${escapeHtml(t('snapNotesPlaceholder', lang))}" style="padding:6px 10px;border-radius:7px;border:1px solid var(--border-strong);background:var(--bg-input);font-size:0.84rem;min-width:190px"/>
            <button type="button" class="btn btn-sm btn-primary" data-action="record-snapshot">${PLUS_ICON} ${escapeHtml(t('recordSnapshot', lang))}</button>
          </div>
        </div>
        <div class="card-body">
          <div style="margin-bottom:14px">${trendSvg}</div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('snapDate', lang))}</th>
                  <th class="num">${escapeHtml(t('snapAssets', lang))}</th>
                  <th class="num">${escapeHtml(t('snapLiab', lang))}</th>
                  <th class="num">${escapeHtml(t('snapNetWorth', lang))}</th>
                  <th class="num">${escapeHtml(t('snapFx', lang))}</th>
                  <th>${escapeHtml(t('notes', lang))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${snapRows}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('hintTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('hintSubtitle', lang))}</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-hint">${PLUS_ICON} ${escapeHtml(t('addHint', lang))}</button>
        </div>
        <div class="card-body">
          <div class="callout callout-danger"><span><strong>${escapeHtml(t('securityTitle', lang))}</strong> ${escapeHtml(t('securityBody', lang))}</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('hmPortal', lang))}</th>
                  <th>${escapeHtml(t('hmUser', lang))}</th>
                  <th>${escapeHtml(t('hmLogin', lang))}</th>
                  <th>${escapeHtml(t('hmTxn', lang))}</th>
                  <th>${escapeHtml(t('hmOtp', lang))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${hintRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TAB 8 — A4 PRINT-READY DOSSIER, BACKUP & SECURITY CENTER
     ======================================================================== */
  function renderDossier(ctx) {
    const { state, lang, recordCount, hasVaultLock, grayscale, printOpts, swStatus } = ctx;
    const lastBackup = state.meta.lastBackupAt ? formatDateLocal(state.meta.lastBackupAt.slice(0, 10), lang, true) : t('neverLabel', lang);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(t('dosTitle', lang))}</h1>
          <p class="page-subtitle">${escapeHtml(t('dosSubtitle', lang))}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">${escapeHtml(t('printCardTitle', lang))}</h2>
            <p class="card-subtitle">${escapeHtml(t('printCardSub', lang))}</p>
          </div>
          <button type="button" class="btn btn-primary" data-action="print-dossier">${PRINT_ICON} ${escapeHtml(t('printNowBtn', lang))}</button>
        </div>
        <div class="card-body">
          <div class="field" style="margin-bottom:12px">
            <label for="family-note-area">${escapeHtml(t('familyNote', lang))}</label>
            <textarea id="family-note-area" rows="4" data-bind="profile.familyNote">${escapeHtml(state.profile.familyNote)}</textarea>
            <div style="margin-top:6px">
              <button type="button" class="btn btn-sm" data-action="fill-default-note">${escapeHtml(t('defaultFamilyNoteBtn', lang))}</button>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:16px">
            <label class="checkbox-row"><input type="checkbox" data-print-opt="includeGuide" ${printOpts.includeGuide ? 'checked' : ''}/> <span>${escapeHtml(t('includeGuidePrint', lang))}</span></label>
            <label class="checkbox-row"><input type="checkbox" data-print-opt="includeHints" ${printOpts.includeHints ? 'checked' : ''}/> <span>${escapeHtml(t('includeHintsPrint', lang))}</span></label>
            <label class="checkbox-row"><input type="checkbox" data-print-opt="includeTx" ${printOpts.includeTx ? 'checked' : ''}/> <span>${escapeHtml(t('includeTxPrint', lang))}</span></label>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">${escapeHtml(t('backupTitle', lang))}</h2>
              <p class="card-subtitle">${escapeHtml(t('backupSub', lang))}</p>
            </div>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:10px">
            <div class="field-hint">${escapeHtml(t('lastBackupLabel', lang))} <strong>${escapeHtml(lastBackup)}</strong></div>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              <button type="button" class="btn btn-primary btn-sm" data-action="export-json">${DL_ICON} ${escapeHtml(t('exportJson', lang))}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-enc-export">${DL_ICON} ${escapeHtml(t('exportEncBtn', lang))}</button>
              <button type="button" class="btn btn-sm" data-action="trigger-import">${escapeHtml(t('importJsonBtn', lang))}</button>
              <button type="button" class="btn btn-sm" data-action="export-holdings-csv">${escapeHtml(t('exportHoldingsCsv', lang))}</button>
              <button type="button" class="btn btn-sm" data-action="export-tx-csv">${escapeHtml(t('exportTxCsv', lang))}</button>
            </div>
            <hr style="border:none;border-top:1px solid var(--border-subtle);margin:4px 0"/>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              <button type="button" class="btn btn-sm" data-action="load-demo">${escapeHtml(t('loadDemo', lang))}</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="open-clear-modal">${escapeHtml(t('clearAll', lang))}</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">${escapeHtml(t('vaultTitle', lang))}</h2>
              <p class="card-subtitle">${escapeHtml(t('vaultSub', lang))}</p>
            </div>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px">
            <div class="callout ${hasVaultLock ? 'callout-success' : ''}" style="margin:0">
              <span>${escapeHtml(hasVaultLock ? t('vaultStatusLocked', lang) : t('vaultStatusOpen', lang))}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${hasVaultLock
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="lock-now">${escapeHtml(t('vaultLockBtn', lang))}</button>
                   <button type="button" class="btn btn-sm" data-action="open-set-lock">${escapeHtml(t('changePassphraseBtn', lang))}</button>
                   <button type="button" class="btn btn-danger btn-sm" data-action="remove-lock">${escapeHtml(t('removePassphraseBtn', lang))}</button>`
                : `<button type="button" class="btn btn-primary btn-sm" data-action="open-set-lock">${escapeHtml(t('setPassphraseBtn', lang))}</button>`}
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${escapeHtml(t('prefsTitle', lang))}</h2>
        </div>
        <div class="card-body">
          <div class="grid-2" style="align-items:center">
            <div style="display:flex;flex-direction:column;gap:12px">
              <label class="checkbox-row"><input type="checkbox" data-action-change="toggle-grayscale" ${grayscale ? 'checked' : ''}/> <span>${escapeHtml(t('grayscaleToggle', lang))}</span></label>
              <div class="field" style="max-width:220px">
                <label>${escapeHtml(t('usdRateQuick', lang))}</label>
                <input type="number" step="0.01" min="1" class="num-input" data-bind="meta.usdToInr" data-type="num" value="${toNum(state.meta.usdToInr) || 85}"/>
              </div>
            </div>
            <div class="calc-result-box">
              <div class="calc-stat-row"><span>${escapeHtml(t('dbNameLabel', lang))}</span><strong>${escapeHtml(window.SVDB.DB_NAME)}</strong></div>
              <div class="calc-stat-row"><span>${escapeHtml(t('recordsCountLabel', lang))}</span><strong class="tabular">${recordCount}</strong></div>
              <div class="calc-stat-row"><span>${escapeHtml(t('offlineReadyLabel', lang))}</span><span class="badge ${swStatus === 'active' ? 'badge-positive' : 'badge-neutral'}">${escapeHtml(swStatus === 'active' ? t('swActive', lang) : t('swPending', lang))}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     A4 PRINT-READY FAMILY LEGACY DOSSIER
     ======================================================================== */
  function renderPrintDossier(ctx) {
    const { state, summary, lang, printOpts, selectedMonth } = ctx;
    const fx = summary.fx;
    const p = state.profile;

    const allocRows = summary.allocation.map((a) => `
      <tr>
        <td>${escapeHtml(t(a.key, lang))}</td>
        <td class="num">${escapeHtml(formatINR(a.value, false))}</td>
        <td class="num">${escapeHtml(formatPct(a.share, false, 1))}</td>
      </tr>
    `).join('');

    const bankRows = state.banks.map((b) => `
      <tr>
        <td>${escapeHtml(b.bankName)}</td>
        <td>${escapeHtml(t('acc_' + b.accountType, lang))}</td>
        <td>${escapeHtml(b.branchIfsc)}</td>
        <td>${escapeHtml(b.cif)}</td>
        <td>${escapeHtml(b.nominee)}</td>
        <td class="num">${escapeHtml(formatINR(b.value, false))}</td>
      </tr>
    `).join('');

    const liabRows = state.liabilities.map((l) => `
      <tr>
        <td>${escapeHtml(l.lender)}</td>
        <td>${escapeHtml(t('loan_' + l.type, lang))}</td>
        <td class="num">${toNum(l.interestRate).toFixed(2)}%</td>
        <td class="num">${escapeHtml(formatINR(l.emi, false))}</td>
        <td class="num">${escapeHtml(formatINR(l.balance, false))}</td>
      </tr>
    `).join('');

    const govtRows = state.govtSecurities.map((g) => `
      <tr>
        <td>${escapeHtml(t('sec_' + g.type, lang))}</td>
        <td>${escapeHtml(g.name)}</td>
        <td>${escapeHtml(g.isin)}</td>
        <td>${escapeHtml(g.maturityDate || '—')}</td>
        <td class="num">${escapeHtml(formatINR(g.value, false))}</td>
      </tr>
    `).join('');

    const retRows = state.retirementSchemes.map((r) => `
      <tr>
        <td>${escapeHtml(r.scheme)}</td>
        <td class="num">${toNum(r.allocation).toFixed(1)}%</td>
        <td class="num">${escapeHtml(formatINR(r.value, false))}</td>
      </tr>
    `).join('');

    const mfRows = state.mutualFunds.map((m) => `
      <tr>
        <td>${escapeHtml(m.amc)}</td>
        <td>${escapeHtml(m.rta)}</td>
        <td>${escapeHtml(m.folio)}</td>
        <td class="num">${formatQty(m.units)}</td>
        <td class="num">${escapeHtml(formatINR(m.currentValue, false))}</td>
      </tr>
    `).join('');

    const stRows = state.indianStocks.map((s) => `
      <tr>
        <td><strong>${escapeHtml(s.ticker)}</strong></td>
        <td class="num">${formatQty(s.qty)}</td>
        <td class="num">${escapeHtml(formatINR(s.avgPrice, false))}</td>
        <td class="num">${escapeHtml(formatINR(s.currentPrice, false))}</td>
        <td class="num">${escapeHtml(formatINR(toNum(s.qty) * toNum(s.currentPrice), false))}</td>
      </tr>
    `).join('');

    const glRows = state.globalStocks.map((g) => {
      const valUsd = toNum(g.qty) * toNum(g.currentPriceUsd);
      return `
        <tr>
          <td><strong>${escapeHtml(g.ticker)}</strong></td>
          <td class="num">${formatQty(g.qty)}</td>
          <td class="num">${escapeHtml(formatUSD(valUsd, false))}</td>
          <td class="num">${escapeHtml(formatINR(valUsd * fx, false))}</td>
        </tr>
      `;
    }).join('');

    const insRows = state.insurance.map((i) => `
      <tr>
        <td>${escapeHtml(i.insurer)}</td>
        <td>${escapeHtml(i.policyNo)}</td>
        <td>${escapeHtml(t('pol_' + i.type, lang))}</td>
        <td class="num">${escapeHtml(formatINR(i.sumAssured, false))}</td>
        <td>${escapeHtml(i.renewalDate || '—')}</td>
        <td>${escapeHtml(i.nominee)}</td>
      </tr>
    `).join('');

    const walRows = state.wallets.map((w) => `
      <tr>
        <td>${escapeHtml(w.name)}</td>
        <td>${escapeHtml(w.handle)}</td>
        <td>${escapeHtml(w.linkedBank)}</td>
        <td>${w.directBank ? 'Bank-linked (excl.)' : 'Stored'}</td>
        <td class="num">${escapeHtml(formatINR(w.balance, false))}</td>
      </tr>
    `).join('');

    const docRows = state.docMap.map((d) => `
      <tr>
        <td>${escapeHtml(t('doc_' + d.category, lang))}</td>
        <td>${escapeHtml(d.location)}</td>
        <td>${escapeHtml(d.digitalPath)}</td>
        <td>${escapeHtml(d.notes)}</td>
      </tr>
    `).join('');

    const guideBlock = printOpts.includeGuide ? `
      <div class="pd-section pd-section-break">
        <h2>${escapeHtml(t('claimGuideTitle', lang))}</h2>
        <div class="pd-claim-grid">
          ${(CLAIM_GUIDE[lang] || CLAIM_GUIDE.en).map((g, i) => `
            <div class="pd-claim-box">
              <strong>${i + 1}. ${escapeHtml(g.title)}</strong>
              <div>${escapeHtml(g.body)}</div>
              <div style="margin-top:3px;font-weight:600">${escapeHtml(g.meta)}</div>
            </div>
          `).join('')}
        </div>
      </div>` : '';

    const hintBlock = printOpts.includeHints && state.hintMatrix.length > 0 ? `
      <div class="pd-section">
        <h2>${escapeHtml(t('hintTitle', lang))}</h2>
        <table class="pd-table">
          <thead><tr><th>${escapeHtml(t('hmPortal', lang))}</th><th>${escapeHtml(t('hmUser', lang))}</th><th>${escapeHtml(t('hmLogin', lang))}</th><th>${escapeHtml(t('hmTxn', lang))}</th><th>${escapeHtml(t('hmOtp', lang))}</th></tr></thead>
          <tbody>${state.hintMatrix.map((h) => `<tr><td>${escapeHtml(h.portal)}</td><td>${escapeHtml(h.userHint)}</td><td>${escapeHtml(h.loginHint)}</td><td>${escapeHtml(h.txnHint)}</td><td>${escapeHtml(h.otpInfo)}</td></tr>`).join('')}</tbody>
        </table>
      </div>` : '';

    const monthTx = state.transactions.filter((tx) => tx.date && tx.date.startsWith(selectedMonth));
    const txBlock = printOpts.includeTx && monthTx.length > 0 ? `
      <div class="pd-section">
        <h2>${escapeHtml(t('ledgerTitle', lang))} — ${escapeHtml(formatMonthLocal(selectedMonth, lang))}</h2>
        <table class="pd-table">
          <thead><tr><th>${escapeHtml(t('date', lang))}</th><th>${escapeHtml(t('txType', lang))}</th><th>${escapeHtml(t('category', lang))}</th><th>${escapeHtml(t('notes', lang))}</th><th class="num">${escapeHtml(t('amountInr', lang))}</th></tr></thead>
          <tbody>${monthTx.map((tx) => `<tr><td>${escapeHtml(tx.date)}</td><td>${escapeHtml(t('type_' + tx.type, lang))}</td><td>${escapeHtml(t('cat_' + tx.category, lang))}</td><td>${escapeHtml(tx.notes)}</td><td class="num">${escapeHtml(formatINR(tx.amount, false))}</td></tr>`).join('')}</tbody>
        </table>
      </div>` : '';

    return `
      <div class="pd-header">
        <div class="pd-brand">
          <img src="./favicon.svg" alt="Shri Vittam"/>
          <div>
            <h1>${escapeHtml(t('appTitle', lang))} — Family Wealth Legacy Dossier</h1>
            <p>${escapeHtml(t('appSubtitle', lang))}</p>
          </div>
        </div>
        <div class="pd-meta">
          <div><strong>Date:</strong> ${escapeHtml(formatDateLocal(todayISO(), lang, true))}</div>
          <div><strong>USD → INR:</strong> ₹${fx.toFixed(2)}</div>
        </div>
      </div>

      <div class="pd-warning"><strong>${escapeHtml(t('securityTitle', lang))}</strong> ${escapeHtml(t('securityBody', lang))}</div>

      ${p.familyNote ? `<div class="pd-note-box"><strong>${escapeHtml(t('familyNote', lang))}:</strong>\n${escapeHtml(p.familyNote)}</div>` : ''}

      <div class="pd-section">
        <h2>${escapeHtml(t('profileTitle', lang))}</h2>
        <div class="pd-grid-2">
          <div class="pd-kv"><strong>${escapeHtml(t('fullName', lang))}</strong>${escapeHtml(p.fullName || '—')}</div>
          <div class="pd-kv"><strong>${escapeHtml(t('primaryNominee', lang))}</strong>${escapeHtml(p.primaryNominee || '—')}</div>
          <div class="pd-kv"><strong>${escapeHtml(t('dob', lang))} / PAN</strong>${escapeHtml(p.dob || '—')} • ${escapeHtml(p.pan || '—')}</div>
          <div class="pd-kv"><strong>${escapeHtml(t('govtIdLast4', lang))}</strong>XXXX-XXXX-${escapeHtml(p.govtIdLast4 || '____')}</div>
          <div class="pd-kv"><strong>${escapeHtml(t('contact', lang))}</strong>${escapeHtml(p.contact || '—')}</div>
          <div class="pd-kv"><strong>${escapeHtml(t('reviewDate', lang))}</strong>${escapeHtml(p.reviewDate || '—')}</div>
        </div>
      </div>

      <div class="pd-section">
        <h2>${escapeHtml(t('dashTitle', lang))}</h2>
        <div class="pd-kpi-row">
          <div class="pd-kpi"><div class="pd-kpi-label">${escapeHtml(t('kpiAssets', lang))}</div><div class="pd-kpi-val">${escapeHtml(formatINR(summary.totalAssets, false, true))}</div></div>
          <div class="pd-kpi"><div class="pd-kpi-label">${escapeHtml(t('kpiLiabilities', lang))}</div><div class="pd-kpi-val">${escapeHtml(formatINR(summary.liabilitiesTotal, false, true))}</div></div>
          <div class="pd-kpi"><div class="pd-kpi-label">${escapeHtml(t('kpiNetWorth', lang))}</div><div class="pd-kpi-val">${escapeHtml(formatINR(summary.netWorth, false, true))}</div></div>
          <div class="pd-kpi"><div class="pd-kpi-label">USD → INR</div><div class="pd-kpi-val">₹${fx.toFixed(2)}</div></div>
        </div>
        <table class="pd-table">
          <thead><tr><th>${escapeHtml(t('colAssetClass', lang))}</th><th class="num">${escapeHtml(t('colValue', lang))}</th><th class="num">${escapeHtml(t('colShare', lang))}</th></tr></thead>
          <tbody>${allocRows}</tbody>
        </table>
      </div>

      ${state.banks.length ? `<div class="pd-section"><h2>${escapeHtml(t('ac_banking', lang))}</h2><table class="pd-table"><thead><tr><th>Bank</th><th>Type</th><th>Branch/IFSC</th><th>CIF</th><th>Nominee</th><th class="num">Value (₹)</th></tr></thead><tbody>${bankRows}</tbody></table></div>` : ''}
      ${state.liabilities.length ? `<div class="pd-section"><h2>${escapeHtml(t('liabTitle', lang))}</h2><table class="pd-table"><thead><tr><th>Lender</th><th>Type</th><th class="num">Rate</th><th class="num">EMI</th><th class="num">Balance (₹)</th></tr></thead><tbody>${liabRows}</tbody></table></div>` : ''}
      ${state.govtSecurities.length ? `<div class="pd-section"><h2>${escapeHtml(t('rbiSection', lang))} (RDG: ${escapeHtml(state.rbiMeta.rdgAccount || '—')})</h2><table class="pd-table"><thead><tr><th>Type</th><th>Name</th><th>ISIN/Ref</th><th>Maturity</th><th class="num">Value (₹)</th></tr></thead><tbody>${govtRows}</tbody></table></div>` : ''}
      ${state.retirementSchemes.length ? `<div class="pd-section"><h2>${escapeHtml(t('retSection', lang))} (PRAN: ${escapeHtml(state.retirementMeta.npsPran || '—')} • UAN: ${escapeHtml(state.retirementMeta.epfUan || '—')})</h2><table class="pd-table"><thead><tr><th>Scheme</th><th class="num">Alloc %</th><th class="num">Value (₹)</th></tr></thead><tbody>${retRows}</tbody></table></div>` : ''}
      ${state.mutualFunds.length ? `<div class="pd-section"><h2>${escapeHtml(t('mfSection', lang))}</h2><table class="pd-table"><thead><tr><th>Scheme / AMC</th><th>RTA</th><th>Folio</th><th class="num">Units</th><th class="num">Current (₹)</th></tr></thead><tbody>${mfRows}</tbody></table></div>` : ''}
      ${state.indianStocks.length ? `<div class="pd-section"><h2>${escapeHtml(t('eqSection', lang))} (${escapeHtml(state.dematMeta.brokerName || '—')} • ${escapeHtml(state.dematMeta.boId || '—')})</h2><table class="pd-table"><thead><tr><th>Ticker</th><th class="num">Qty</th><th class="num">Avg (₹)</th><th class="num">Curr (₹)</th><th class="num">Value (₹)</th></tr></thead><tbody>${stRows}</tbody></table></div>` : ''}
      ${state.globalStocks.length ? `<div class="pd-section"><h2>${escapeHtml(t('glSection', lang))} (${escapeHtml(state.globalMeta.platform || '—')})</h2><table class="pd-table"><thead><tr><th>Ticker</th><th class="num">Qty</th><th class="num">Value ($)</th><th class="num">Auto INR (₹)</th></tr></thead><tbody>${glRows}</tbody></table></div>` : ''}
      ${state.wallets.length ? `<div class="pd-section"><h2>${escapeHtml(t('walSection', lang))}</h2><table class="pd-table"><thead><tr><th>Wallet</th><th>ID/Email</th><th>Linked Bank</th><th>Mode</th><th class="num">Balance (₹)</th></tr></thead><tbody>${walRows}</tbody></table></div>` : ''}
      ${state.insurance.length ? `<div class="pd-section"><h2>${escapeHtml(t('insSection', lang))}</h2><table class="pd-table"><thead><tr><th>Insurer</th><th>Policy No.</th><th>Type</th><th class="num">Sum Assured</th><th>Renewal</th><th>Nominee</th></tr></thead><tbody>${insRows}</tbody></table></div>` : ''}

      <div class="pd-section">
        <h2>${escapeHtml(t('docMapTitle', lang))}</h2>
        <table class="pd-table">
          <thead><tr><th>${escapeHtml(t('docCat', lang))}</th><th>${escapeHtml(t('docLoc', lang))}</th><th>${escapeHtml(t('docDigital', lang))}</th><th>${escapeHtml(t('notes', lang))}</th></tr></thead>
          <tbody>${docRows}</tbody>
        </table>
      </div>

      ${hintBlock}
      ${txBlock}
      ${guideBlock}

      <div class="pd-sig-row">
        <div class="pd-sig-line">Account Holder Signature &amp; Date</div>
        <div class="pd-sig-line">Primary Nominee / Witness Acknowledgment</div>
      </div>

      <div class="pd-footer">
        <div>${escapeHtml(t('footerAttr', lang))} • ${escapeHtml(t('footerSource', lang))}: https://github.com/Shriradhakrishnasharnam-Informatics/shri-vittam</div>
        <div>A Shriradhakrishnasharnam Informatics Initiative • श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स का एक उपक्रम • श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स इत्यस्य उपक्रमः</div>
      </div>
    `;
  }

  return {
    renderDashboard,
    renderCashflow,
    renderBanking,
    renderGovt,
    renderInvestments,
    renderWalletsAndCalc,
    renderCalculatorBody,
    renderLegacy,
    renderDossier,
    renderPrintDossier
  };
})();
