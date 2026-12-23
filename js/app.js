/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Main Application Controller
   ========================================================================== */

(() => {
  const { DB_NAME, PREFS, loadState, saveState, createEmptyState, createDemoState, mergeWithDefaults, getPref, setPref, countRecords } = window.SVDB;
  const { t, DEFAULT_FAMILY_NOTE } = window.SVI18n;
  const { computeSummary } = window.SVCalc;
  const { escapeHtml, formatINR, currentMonthISO, todayISO, uid, downloadFile, downloadCSV, toNum } = window.SVFormat;
  const R = window.SVRenderers;

  const TABS = [
    { id: 'dashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>' },
    { id: 'cashflow', icon: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>' },
    { id: 'banking', icon: '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>' },
    { id: 'govt', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
    { id: 'investments', icon: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
    { id: 'wallets', icon: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>' },
    { id: 'legacy', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { id: 'dossier', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>' }
  ];

  const app = {
    state: createEmptyState(),
    lang: getPref(PREFS.LANG, 'en'),
    theme: getPref(PREFS.THEME, window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    hideBalances: getPref(PREFS.HIDE_BALANCES, '0') === '1',
    grayscale: getPref(PREFS.GRAYSCALE, '0') === '1',
    bannerDismissed: getPref(PREFS.BANNER_DISMISSED, '0') === '1',
    sidebarCollapsed: getPref(PREFS.SIDEBAR_COLLAPSED, '0') === '1',
    activeTab: 'dashboard',
    selectedMonth: currentMonthISO(),
    bankFilter: 'all',
    txFilters: { search: '', type: 'all', category: 'all', mode: 'all' },
    printOpts: { includeGuide: true, includeHints: false, includeTx: false },
    calcState: {
      active: 'sip',
      sip: { monthly: 15000, stepUpPct: 10, annualRatePct: 12, years: 15 },
      ppf: { annualDeposit: 150000, annualRatePct: 7.1, years: 15 },
      fdrd: { mode: 'fd', amount: 200000, annualRatePct: 7.25, years: 5, compounding: 'quarterly' },
      emi: { loanAmount: 2500000, annualRatePct: 8.5, years: 20 },
      ef: { monthlyEssential: 40000, targetMonths: 6, currentLiquid: 150000 }
    },
    vaultLocked: false,
    swStatus: 'pending',
    saveTimer: null,
    pendingImportEnvelope: null
  };

  /* -------------------- HELPERS -------------------- */

  function hasVaultLock() {
    return !!getPref(PREFS.VAULT_VERIFIER, '');
  }

  function showToast(message, kind = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${kind === 'error' ? 'toast-error' : kind === 'success' ? 'toast-success' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  function scheduleSave() {
    clearTimeout(app.saveTimer);
    app.saveTimer = setTimeout(() => {
      saveState(app.state);
    }, 240);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] === undefined || cur[k] === null) return;
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function applyThemeAndPrefs() {
    document.documentElement.setAttribute('data-theme', app.theme);
    document.documentElement.setAttribute('data-grayscale', app.grayscale ? 'true' : 'false');
    document.documentElement.setAttribute('lang', app.lang);
    document.body.classList.toggle('sidebar-collapsed', app.sidebarCollapsed);
    document.title = `${t('appTitle', app.lang)} — ${t('appSubtitle', app.lang)}`;
  }

  /* -------------------- CHROME RENDER -------------------- */

  function renderChrome() {
    applyThemeAndPrefs();

    const titleEl = document.getElementById('brand-title');
    const subEl = document.getElementById('brand-subtitle');
    if (titleEl) titleEl.textContent = t('appTitle', app.lang);
    if (subEl) subEl.textContent = t('appSubtitle', app.lang);

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === app.lang);
    });

    const eyeBtn = document.getElementById('btn-privacy');
    if (eyeBtn) {
      eyeBtn.classList.toggle('active', app.hideBalances);
      eyeBtn.title = t(app.hideBalances ? 'privacyShow' : 'privacyHide', app.lang);
      eyeBtn.setAttribute('aria-label', eyeBtn.title);
      eyeBtn.innerHTML = app.hideBalances
        ? '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    }

    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.title = t('themeToggle', app.lang);
      themeBtn.setAttribute('aria-label', themeBtn.title);
      themeBtn.innerHTML = app.theme === 'dark'
        ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }

    const lockBtn = document.getElementById('btn-lock-top');
    if (lockBtn) {
      lockBtn.classList.toggle('hidden', !hasVaultLock());
      lockBtn.title = t('vaultLockBtn', app.lang);
      lockBtn.setAttribute('aria-label', lockBtn.title);
    }

    const printTop = document.getElementById('btn-print-top');
    if (printTop) {
      printTop.title = t('printBtn', app.lang);
      printTop.setAttribute('aria-label', printTop.title);
    }

    // Navigation lists
    const summary = computeSummary(app.state, app.selectedMonth);
    const sideNav = document.getElementById('sidebar-nav');
    if (sideNav) {
      sideNav.innerHTML = TABS.map((tb) => `
        <button type="button" class="nav-item ${app.activeTab === tb.id ? 'active' : ''}" data-tab="${tb.id}" title="${escapeHtml(t('tab_' + tb.id, app.lang))}">
          <svg viewBox="0 0 24 24">${tb.icon}</svg>
          <span>${escapeHtml(t('tab_' + tb.id, app.lang))}</span>
        </button>
      `).join('');
    }

    const sideSum = document.getElementById('sidebar-summary');
    if (sideSum) {
      sideSum.innerHTML = `
        <div class="sidebar-summary-label">${escapeHtml(t('kpiNetWorth', app.lang))}</div>
        <div class="sidebar-summary-value tabular">${escapeHtml(formatINR(summary.netWorth, app.hideBalances, true))}</div>
        <div class="sidebar-summary-meta">
          <span>USD/INR</span>
          <strong class="tabular">₹${summary.fx.toFixed(2)}</strong>
        </div>
      `;
    }

    const bNav = document.getElementById('bottom-nav-inner');
    if (bNav) {
      bNav.innerHTML = TABS.map((tb) => `
        <button type="button" class="bnav-item ${app.activeTab === tb.id ? 'active' : ''}" data-tab="${tb.id}">
          <svg viewBox="0 0 24 24">${tb.icon}</svg>
          <span>${escapeHtml(t('stab_' + tb.id, app.lang))}</span>
        </button>
      `).join('');
    }

    // Security banner
    const banner = document.getElementById('security-banner');
    if (banner) {
      banner.classList.toggle('hidden', app.bannerDismissed);
      const stEl = document.getElementById('sec-banner-title');
      const sbEl = document.getElementById('sec-banner-body');
      const sdEl = document.getElementById('sec-banner-dismiss');
      if (stEl) stEl.textContent = t('securityTitle', app.lang);
      if (sbEl) sbEl.textContent = t('securityBody', app.lang);
      if (sdEl) sdEl.textContent = t('dismiss', app.lang);
    }

    // Localized Footer
    const ftAttr = document.getElementById('footer-attr');
    const ftSource = document.getElementById('footer-source');
    const ftNotice = document.getElementById('footer-notice');
    const ftNote = document.getElementById('footer-offline-note');
    if (ftAttr) ftAttr.textContent = t('footerAttr', app.lang);
    if (ftSource) ftSource.textContent = t('footerSource', app.lang);
    if (ftNotice) ftNotice.textContent = t('footerNotice', app.lang);
    if (ftNote) ftNote.textContent = t('footerOfflineNote', app.lang);

    // Lock Screen Localization
    const lockScreen = document.getElementById('lock-screen');
    if (lockScreen) {
      lockScreen.classList.toggle('hidden', !app.vaultLocked);
      document.getElementById('lock-title').textContent = t('unlockTitle', app.lang);
      document.getElementById('lock-sub').textContent = t('unlockSub', app.lang);
      document.getElementById('lock-pass-label').textContent = t('enterPassphrase', app.lang);
      document.getElementById('lock-submit').textContent = t('unlockBtn', app.lang);
    }
  }

  function renderView() {
    const view = document.getElementById('tab-view');
    if (!view) return;
    const summary = computeSummary(app.state, app.selectedMonth);
    const ctx = {
      state: app.state,
      summary,
      lang: app.lang,
      hide: app.hideBalances,
      selectedMonth: app.selectedMonth,
      bankFilter: app.bankFilter,
      txFilters: app.txFilters,
      calcState: app.calcState,
      printOpts: app.printOpts,
      grayscale: app.grayscale,
      hasVaultLock: hasVaultLock(),
      recordCount: countRecords(app.state),
      swStatus: app.swStatus
    };

    let html = '';
    switch (app.activeTab) {
      case 'dashboard': html = R.renderDashboard(ctx); break;
      case 'cashflow': html = R.renderCashflow(ctx); break;
      case 'banking': html = R.renderBanking(ctx); break;
      case 'govt': html = R.renderGovt(ctx); break;
      case 'investments': html = R.renderInvestments(ctx); break;
      case 'wallets': html = R.renderWalletsAndCalc(ctx); break;
      case 'legacy': html = R.renderLegacy(ctx); break;
      case 'dossier': html = R.renderDossier(ctx); break;
      default: html = R.renderDashboard(ctx);
    }

    view.innerHTML = `<div class="tab-panel">${html}</div>`;
    renderPrintArea(ctx);
  }

  function renderPrintArea(ctx) {
    const el = document.getElementById('print-dossier');
    if (el) el.innerHTML = R.renderPrintDossier(ctx);
  }

  function renderAll() {
    renderChrome();
    renderView();
  }

  function updateSidebarLive() {
    const summary = computeSummary(app.state, app.selectedMonth);
    const sideSum = document.getElementById('sidebar-summary');
    if (sideSum) {
      sideSum.innerHTML = `
        <div class="sidebar-summary-label">${escapeHtml(t('kpiNetWorth', app.lang))}</div>
        <div class="sidebar-summary-value tabular">${escapeHtml(formatINR(summary.netWorth, app.hideBalances, true))}</div>
        <div class="sidebar-summary-meta">
          <span>USD/INR</span>
          <strong class="tabular">₹${summary.fx.toFixed(2)}</strong>
        </div>
      `;
    }
  }

  /* -------------------- EXPORTS -------------------- */

  function exportPlainJSON() {
    app.state.meta.lastBackupAt = new Date().toISOString();
    saveState(app.state);
    const fname = `shri-vittam-backup-${todayISO()}.json`;
    downloadFile(fname, JSON.stringify(app.state, null, 2), 'application/json;charset=utf-8');
    showToast(`${fname}`, 'success');
    if (app.activeTab === 'dossier') renderView();
  }

  function exportTxCSV() {
    const headers = ['Date', 'Type', 'Category', 'Mode', 'Recurring', 'Amount (INR)', 'Notes'];
    const rows = app.state.transactions.map((tx) => [
      tx.date,
      tx.type,
      tx.category,
      tx.mode,
      tx.recurring ? 'Yes' : 'No',
      toNum(tx.amount).toFixed(2),
      tx.notes || ''
    ]);
    downloadCSV(`shri-vittam-transactions-${todayISO()}.csv`, headers, rows);
    showToast('CSV exported.', 'success');
  }

  function exportHoldingsCSV() {
    const fx = toNum(app.state.meta.usdToInr) || 85;
    const headers = ['Asset Class', 'Name / Ticker', 'Ref / Folio / ISIN', 'Qty / Units', 'Invested (INR)', 'Current Value (INR)', 'Currency Note'];
    const rows = [];

    app.state.banks.forEach((b) => rows.push(['Banking/PPF/FD', b.bankName, b.branchIfsc, '', '', toNum(b.value).toFixed(2), b.accountType]));
    app.state.govtSecurities.forEach((g) => rows.push(['Govt/RBI', g.name, g.isin, g.grams || '', '', toNum(g.value).toFixed(2), g.type]));
    app.state.retirementSchemes.forEach((r) => rows.push(['Retirement', r.scheme, app.state.retirementMeta.npsPran || '', '', '', toNum(r.value).toFixed(2), `${r.allocation}%`]));
    app.state.mutualFunds.forEach((m) => rows.push(['Mutual Fund', m.amc, m.folio, m.units, toNum(m.invested).toFixed(2), toNum(m.currentValue).toFixed(2), m.rta]));
    app.state.indianStocks.forEach((s) => rows.push(['Indian Stock', s.ticker, app.state.dematMeta.boId || '', s.qty, (toNum(s.qty) * toNum(s.avgPrice)).toFixed(2), (toNum(s.qty) * toNum(s.currentPrice)).toFixed(2), 'INR']));
    app.state.globalStocks.forEach((g) => {
      const invUsd = toNum(g.qty) * toNum(g.avgPriceUsd);
      const curUsd = toNum(g.qty) * toNum(g.currentPriceUsd);
      rows.push(['Global/GIFT', g.ticker, app.state.globalMeta.accountId || '', g.qty, (invUsd * fx).toFixed(2), (curUsd * fx).toFixed(2), `USD @ ${fx}`]);
    });
    app.state.wallets.filter((w) => !w.directBank).forEach((w) => rows.push(['Wallet', w.name, w.handle, '', '', toNum(w.balance).toFixed(2), 'INR']));
    app.state.physicalAssets.forEach((p) => rows.push(['Physical/Custom', p.name, p.notes, '', '', toNum(p.value).toFixed(2), p.category]));
    app.state.liabilities.forEach((l) => rows.push(['Liability', l.lender, l.type, '', '', (-toNum(l.balance)).toFixed(2), `EMI ${l.emi}`]));

    downloadCSV(`shri-vittam-holdings-${todayISO()}.csv`, headers, rows);
    showToast('CSV exported.', 'success');
  }

  /* -------------------- MODALS -------------------- */

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function openPassphraseModal(mode) {
    const title = document.getElementById('pp-modal-title');
    const sub = document.getElementById('pp-modal-sub');
    const confirmWrap = document.getElementById('pp-confirm-wrap');
    const err = document.getElementById('pp-error');
    const form = document.getElementById('pp-form');
    const passLbl = form.querySelector('label[for="pp-input"]');
    const confLbl = form.querySelector('label[for="pp-confirm"]');
    const cancelBtn = document.getElementById('pp-cancel');
    const submitBtn = form.querySelector('button[type="submit"]');
    if (passLbl) passLbl.textContent = t('enterPassphrase', app.lang);
    if (confLbl) confLbl.textContent = t('confirmPassphrase', app.lang);
    if (cancelBtn) cancelBtn.textContent = t('cancel', app.lang);
    if (submitBtn) submitBtn.textContent = t('confirm', app.lang);
    document.getElementById('pp-input').placeholder = t('passphrasePlaceholder', app.lang);
    form.dataset.mode = mode;
    form.reset();
    err.textContent = '';

    if (mode === 'set-lock') {
      title.textContent = t('setPassphraseBtn', app.lang);
      sub.textContent = t('vaultSub', app.lang);
      confirmWrap.classList.remove('hidden');
    } else if (mode === 'enc-export') {
      title.textContent = t('encryptExportTitle', app.lang);
      sub.textContent = t('encryptExportSub', app.lang);
      confirmWrap.classList.remove('hidden');
    } else if (mode === 'dec-import') {
      title.textContent = t('decryptImportTitle', app.lang);
      sub.textContent = t('decryptImportSub', app.lang);
      confirmWrap.classList.add('hidden');
    }

    openModal('passphrase-modal');
    setTimeout(() => document.getElementById('pp-input').focus(), 40);
  }

  /* -------------------- EVENT WIRING -------------------- */

  function bindEvents() {
    // Topbar language buttons
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.lang = btn.dataset.lang;
        setPref(PREFS.LANG, app.lang);
        renderAll();
      });
    });

    // Menu toggle (collapse desktop / slide mobile)
    document.getElementById('btn-menu').addEventListener('click', () => {
      if (window.innerWidth <= 960) {
        document.body.classList.toggle('mobile-nav-open');
      } else {
        app.sidebarCollapsed = !app.sidebarCollapsed;
        setPref(PREFS.SIDEBAR_COLLAPSED, app.sidebarCollapsed ? '1' : '0');
        document.body.classList.toggle('sidebar-collapsed', app.sidebarCollapsed);
      }
    });

    document.getElementById('sidebar-backdrop').addEventListener('click', () => {
      document.body.classList.remove('mobile-nav-open');
    });

    // Privacy eye toggle
    document.getElementById('btn-privacy').addEventListener('click', () => {
      app.hideBalances = !app.hideBalances;
      setPref(PREFS.HIDE_BALANCES, app.hideBalances ? '1' : '0');
      renderAll();
    });

    // Theme toggle
    document.getElementById('btn-theme').addEventListener('click', () => {
      app.theme = app.theme === 'dark' ? 'light' : 'dark';
      setPref(PREFS.THEME, app.theme);
      renderChrome();
    });

    // Lock vault top button
    document.getElementById('btn-lock-top').addEventListener('click', () => {
      if (hasVaultLock()) {
        app.vaultLocked = true;
        renderChrome();
        document.getElementById('lock-pass-input').value = '';
        document.getElementById('lock-error').textContent = '';
      }
    });

    // Print top button
    document.getElementById('btn-print-top').addEventListener('click', () => {
      const summary = computeSummary(app.state, app.selectedMonth);
      renderPrintArea({ state: app.state, summary, lang: app.lang, printOpts: app.printOpts, selectedMonth: app.selectedMonth });
      window.print();
    });

    // Dismiss security banner
    document.getElementById('sec-banner-dismiss').addEventListener('click', () => {
      app.bannerDismissed = true;
      setPref(PREFS.BANNER_DISMISSED, '1');
      document.getElementById('security-banner').classList.add('hidden');
    });

    // Tab navigation delegation (sidebar & mobile bottom nav)
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        app.activeTab = tabBtn.dataset.tab;
        document.body.classList.remove('mobile-nav-open');
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const actBtn = e.target.closest('[data-action]');
      if (!actBtn) return;
      const action = actBtn.dataset.action;

      switch (action) {
        case 'load-demo':
          app.state = createDemoState();
          saveState(app.state);
          renderAll();
          showToast(t('demoLoadedToast', app.lang), 'success');
          break;
        case 'open-clear-modal':
          document.getElementById('clear-modal-title').textContent = t('confirmClearTitle', app.lang);
          document.getElementById('clear-modal-sub').textContent = t('confirmClearSub', app.lang);
          document.getElementById('clear-confirm-btn').textContent = t('clearAll', app.lang);
          document.getElementById('clear-cancel-btn').textContent = t('cancel', app.lang);
          openModal('clear-modal');
          break;
        case 'record-snapshot': {
          const summary = computeSummary(app.state, app.selectedMonth);
          const noteInput = document.getElementById('snap-notes-input');
          const notes = noteInput ? noteInput.value.trim() : '';
          app.state.snapshots.push({
            id: uid('sn'),
            date: todayISO(),
            assets: summary.totalAssets,
            liabilities: summary.liabilitiesTotal,
            netWorth: summary.netWorth,
            usdToInr: summary.fx,
            notes
          });
          saveState(app.state);
          renderView();
          showToast(t('snapshotToast', app.lang), 'success');
          break;
        }
        case 'print-dossier': {
          const summary = computeSummary(app.state, app.selectedMonth);
          renderPrintArea({ state: app.state, summary, lang: app.lang, printOpts: app.printOpts, selectedMonth: app.selectedMonth });
          window.print();
          break;
        }
        case 'export-json':
          exportPlainJSON();
          break;
        case 'open-enc-export':
          openPassphraseModal('enc-export');
          break;
        case 'trigger-import':
          document.getElementById('import-file-input').click();
          break;
        case 'export-tx-csv':
          exportTxCSV();
          break;
        case 'export-holdings-csv':
          exportHoldingsCSV();
          break;
        case 'add-physical':
          app.state.physicalAssets.push({ id: uid('pa'), name: '', category: 'gold', notes: '', value: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-bank':
          app.state.banks.push({ id: uid('bk'), bankName: '', branchIfsc: '', cif: '', accountType: 'primary_savings', interestRate: 3.0, maturityDate: '', nominee: '', value: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-liability':
          app.state.liabilities.push({ id: uid('lb'), lender: '', type: 'home', principal: 0, interestRate: 8.5, emi: 0, balance: 0, notes: '' });
          saveState(app.state);
          renderView();
          break;
        case 'add-govt':
          app.state.govtSecurities.push({ id: uid('gs'), type: 'sgb', name: '', isin: '', grams: 0, couponNotes: '', maturityDate: '', value: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-ret':
          app.state.retirementSchemes.push({ id: uid('rt'), scheme: '', allocation: 0, value: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-mf':
          app.state.mutualFunds.push({ id: uid('mf'), amc: '', rta: 'CAMS', folio: '', plan: 'Direct Growth', units: 0, invested: 0, currentValue: 0, digilocker: false, tag: 'Core' });
          saveState(app.state);
          renderView();
          break;
        case 'add-stock':
          app.state.indianStocks.push({ id: uid('st'), ticker: '', qty: 0, avgPrice: 0, currentPrice: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-global':
          app.state.globalStocks.push({ id: uid('gl'), ticker: '', qty: 0, avgPriceUsd: 0, currentPriceUsd: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-wallet':
          app.state.wallets.push({ id: uid('wl'), name: '', handle: '', linkedBank: '', status: 'Active', directBank: false, notes: '', balance: 0 });
          saveState(app.state);
          renderView();
          break;
        case 'add-insurance':
          app.state.insurance.push({ id: uid('in'), insurer: '', policyNo: '', type: 'term', sumAssured: 0, premium: 0, renewalDate: '', nominee: '' });
          saveState(app.state);
          renderView();
          break;
        case 'add-doc':
          app.state.docMap.push({ id: uid('doc'), category: 'custom', location: '', digitalPath: '', notes: '' });
          saveState(app.state);
          renderView();
          break;
        case 'add-hint':
          app.state.hintMatrix.push({ id: uid('hm'), portal: '', userHint: '', loginHint: '', txnHint: '', otpInfo: '' });
          saveState(app.state);
          renderView();
          break;
        case 'del-item': {
          const listName = actBtn.dataset.list;
          const idx = Number(actBtn.dataset.index);
          if (Array.isArray(app.state[listName]) && idx >= 0 && idx < app.state[listName].length) {
            app.state[listName].splice(idx, 1);
            saveState(app.state);
            renderAll();
            showToast(t('deletedToast', app.lang));
          }
          break;
        }
        case 'set-bank-filter':
          app.bankFilter = actBtn.dataset.val;
          renderView();
          break;
        case 'set-calc':
          app.calcState.active = actBtn.dataset.val;
          renderView();
          break;
        case 'fill-default-note':
          app.state.profile.familyNote = DEFAULT_FAMILY_NOTE[app.lang] || DEFAULT_FAMILY_NOTE.en;
          saveState(app.state);
          renderView();
          break;
        case 'open-set-lock':
          openPassphraseModal('set-lock');
          break;
        case 'lock-now':
          if (hasVaultLock()) {
            app.vaultLocked = true;
            renderChrome();
          }
          break;
        case 'remove-lock':
          setPref(PREFS.VAULT_VERIFIER, null);
          app.vaultLocked = false;
          renderAll();
          showToast(t('vaultRemovedToast', app.lang));
          break;
      }
    });

    // Live input binding — preserves focus by re-rendering only totals or on change
    document.addEventListener('change', (e) => {
      const target = e.target;

      if (target.dataset.actionChange === 'set-month') {
        app.selectedMonth = target.value || currentMonthISO();
        renderAll();
        return;
      }
      if (target.dataset.actionChange === 'toggle-grayscale') {
        app.grayscale = target.checked;
        setPref(PREFS.GRAYSCALE, app.grayscale ? '1' : '0');
        applyThemeAndPrefs();
        return;
      }
      if (target.dataset.printOpt) {
        app.printOpts[target.dataset.printOpt] = target.checked;
        const summary = computeSummary(app.state, app.selectedMonth);
        renderPrintArea({ state: app.state, summary, lang: app.lang, printOpts: app.printOpts, selectedMonth: app.selectedMonth });
        return;
      }
      if (target.dataset.filter) {
        app.txFilters[target.dataset.filter] = target.value;
        renderView();
        return;
      }
      if (target.dataset.calc) {
        const val = target.tagName === 'SELECT' ? target.value : toNum(target.value);
        setByPath(app.calcState, target.dataset.calc, val);
        const calcBody = document.getElementById('calc-body');
        if (calcBody) calcBody.innerHTML = R.renderCalculatorBody(app.calcState.active, app.calcState, app.lang, app.hideBalances);
        return;
      }
      if (target.dataset.bind) {
        let val;
        if (target.dataset.type === 'bool') val = target.checked;
        else if (target.dataset.type === 'num') val = toNum(target.value);
        else val = target.value;
        setByPath(app.state, target.dataset.bind, val);
        saveState(app.state);
        renderChrome();
        renderView();
      }
    });

    // Instant live typing for text/search/calculator & sidebar summary updates
    document.addEventListener('input', (e) => {
      const target = e.target;
      if (target.dataset.filter === 'search') {
        app.txFilters.search = target.value;
        const cursor = target.selectionStart;
        renderView();
        const el = document.getElementById('tx-search');
        if (el) {
          el.focus();
          el.setSelectionRange(cursor, cursor);
        }
        return;
      }
      if (target.dataset.calc) {
        const val = target.tagName === 'SELECT' ? target.value : toNum(target.value);
        setByPath(app.calcState, target.dataset.calc, val);
        const calcBody = document.getElementById('calc-body');
        if (calcBody) {
          // Update only result box smoothly to preserve typing focus
          const tmp = document.createElement('div');
          tmp.innerHTML = R.renderCalculatorBody(app.calcState.active, app.calcState, app.lang, app.hideBalances);
          const newRes = tmp.querySelector('.calc-result-box');
          const oldRes = calcBody.querySelector('.calc-result-box');
          if (newRes && oldRes) oldRes.replaceWith(newRes);
        }
        return;
      }
      if (target.dataset.bind) {
        let val;
        if (target.dataset.type === 'bool') val = target.checked;
        else if (target.dataset.type === 'num') val = toNum(target.value);
        else val = target.value;
        setByPath(app.state, target.dataset.bind, val);
        scheduleSave();
        updateSidebarLive();
      }
    });

    // Transaction quick-add form submit
    document.addEventListener('submit', (e) => {
      if (e.target.id === 'tx-add-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const amount = toNum(fd.get('amount'));
        if (amount <= 0) return;
        const tx = {
          id: uid('tx'),
          date: fd.get('date') || todayISO(),
          type: fd.get('type') || 'expense',
          category: fd.get('category') || 'other',
          mode: fd.get('mode') || 'upi',
          accountId: fd.get('accountId') || '',
          amount,
          recurring: fd.get('recurring') === 'on',
          notes: String(fd.get('notes') || '').trim()
        };
        app.state.transactions.push(tx);
        app.selectedMonth = tx.date.slice(0, 7);
        saveState(app.state);
        renderAll();
        showToast(t('savedToast', app.lang), 'success');
      }
    });

    // Clear Data Modal buttons
    document.getElementById('clear-cancel-btn').addEventListener('click', () => closeModal('clear-modal'));
    document.getElementById('clear-confirm-btn').addEventListener('click', () => {
      app.state = createEmptyState();
      saveState(app.state);
      closeModal('clear-modal');
      renderAll();
      showToast(t('clearedToast', app.lang), 'success');
    });

    // Passphrase modal submit
    document.getElementById('pp-cancel').addEventListener('click', () => {
      app.pendingImportEnvelope = null;
      closeModal('passphrase-modal');
    });

    document.getElementById('pp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const mode = e.target.dataset.mode;
      const p1 = document.getElementById('pp-input').value;
      const p2 = document.getElementById('pp-confirm').value;
      const err = document.getElementById('pp-error');
      err.textContent = '';

      if (!window.SVCrypto.hasWebCrypto()) {
        err.textContent = 'Web Crypto API requires HTTPS or localhost.';
        return;
      }

      if (mode === 'set-lock' || mode === 'enc-export') {
        if (p1.length < 6) {
          err.textContent = t('passphraseTooShort', app.lang);
          return;
        }
        if (p1 !== p2) {
          err.textContent = t('passphraseMismatch', app.lang);
          return;
        }
      }

      try {
        if (mode === 'set-lock') {
          const verifier = await window.SVCrypto.createVaultVerifier(p1);
          setPref(PREFS.VAULT_VERIFIER, JSON.stringify(verifier));
          closeModal('passphrase-modal');
          renderAll();
          showToast(t('vaultSetToast', app.lang), 'success');
        } else if (mode === 'enc-export') {
          app.state.meta.lastBackupAt = new Date().toISOString();
          saveState(app.state);
          const env = await window.SVCrypto.encryptString(JSON.stringify(app.state), p1);
          const fname = `shri-vittam-backup-${todayISO()}.vittam.json`;
          downloadFile(fname, JSON.stringify(env, null, 2), 'application/json;charset=utf-8');
          closeModal('passphrase-modal');
          renderView();
          showToast(t('encExportedToast', app.lang), 'success');
        } else if (mode === 'dec-import') {
          const plain = await window.SVCrypto.decryptString(app.pendingImportEnvelope, p1);
          const parsed = JSON.parse(plain);
          app.state = mergeWithDefaults(parsed);
          app.pendingImportEnvelope = null;
          await saveState(app.state);
          closeModal('passphrase-modal');
          renderAll();
          showToast(t('importSuccessToast', app.lang), 'success');
        }
      } catch {
        err.textContent = mode === 'dec-import' ? t('wrongPassphrase', app.lang) : t('importErrorToast', app.lang);
      }
    });

    // Lock screen unlock submit
    document.getElementById('lock-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pass = document.getElementById('lock-pass-input').value;
      const errEl = document.getElementById('lock-error');
      errEl.textContent = '';
      try {
        const verifier = JSON.parse(getPref(PREFS.VAULT_VERIFIER, '{}'));
        const ok = await window.SVCrypto.verifyVaultPassphrase(verifier, pass);
        if (ok) {
          app.vaultLocked = false;
          renderAll();
        } else {
          errEl.textContent = t('wrongPassphrase', app.lang);
        }
      } catch {
        errEl.textContent = t('wrongPassphrase', app.lang);
      }
    });

    // Import JSON / Encrypted backup file reader
    document.getElementById('import-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed && parsed.format === 'shri-vittam-encrypted') {
          app.pendingImportEnvelope = parsed;
          openPassphraseModal('dec-import');
        } else if (parsed && typeof parsed === 'object') {
          app.state = mergeWithDefaults(parsed);
          await saveState(app.state);
          renderAll();
          showToast(t('importSuccessToast', app.lang), 'success');
        } else {
          showToast(t('importErrorToast', app.lang), 'error');
        }
      } catch {
        showToast(t('importErrorToast', app.lang), 'error');
      }
    });
  }

  /* -------------------- SERVICE WORKER -------------------- */

  async function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      return;
    }
    try {
      await navigator.serviceWorker.register('./sw.js');
      app.swStatus = 'active';
      if (app.activeTab === 'dossier') renderView();
    } catch {
      app.swStatus = 'pending';
    }
  }

  /* -------------------- INIT -------------------- */

  async function init() {
    app.state = await loadState();
    if (hasVaultLock()) {
      app.vaultLocked = true;
    }
    bindEvents();
    renderAll();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
