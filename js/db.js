/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — IndexedDB Storage (SRK_Vittam_DB) & State Schema
   100% blank on first open (no dummy personal identity data).
   Includes optional Demo Data loader for instant testing.
   ========================================================================== */

window.SVDB = (() => {
  const DB_NAME = 'SRK_Vittam_DB';
  const DB_VERSION = 1;
  const STORE_NAME = 'vault';
  const STATE_KEY = 'shri_vittam_state_v1';

  const DEFAULT_CATEGORIES = [
    'groceries',
    'utilities',
    'housing',
    'healthcare',
    'transport',
    'education',
    'family',
    'dharma',
    'lifestyle',
    'insurance',
    'other'
  ];

  const DEFAULT_DOC_SLOTS = [
    { id: 'doc_id', category: 'identity', location: '', digitalPath: '', notes: '' },
    { id: 'doc_will', category: 'legal', location: '', digitalPath: '', notes: '' },
    { id: 'doc_bank', category: 'bank', location: '', digitalPath: '', notes: '' },
    { id: 'doc_ret', category: 'rbi_nps', location: '', digitalPath: '', notes: '' },
    { id: 'doc_ins', category: 'insurance', location: '', digitalPath: '', notes: '' },
    { id: 'doc_global', category: 'global', location: '', digitalPath: '', notes: '' },
    { id: 'doc_contact', category: 'trusted', location: '', digitalPath: '', notes: '' }
  ];

  function createEmptyState() {
    const budgets = {};
    DEFAULT_CATEGORIES.forEach((c) => { budgets[c] = 0; });

    return {
      schemaVersion: 1,
      meta: {
        updatedAt: new Date().toISOString(),
        lastBackupAt: '',
        usdToInr: 85.00,
        isDemo: false
      },
      profile: {
        fullName: '',
        preferredName: '',
        dob: '',
        primaryNominee: '',
        pan: '',
        govtIdLast4: '',
        contact: '',
        reviewDate: '',
        familyNote: ''
      },
      transactions: [],
      budgets,
      banks: [],
      liabilities: [],
      rbiMeta: {
        rdgAccount: '',
        linkedBank: '',
        nominee: ''
      },
      govtSecurities: [],
      retirementMeta: {
        npsPran: '',
        epfUan: '',
        portal: '',
        choice: '',
        nominee: ''
      },
      retirementSchemes: [],
      mutualFunds: [],
      dematMeta: {
        brokerName: '',
        clientCode: '',
        boId: '',
        depository: 'CDSL',
        dematEtfValue: 0,
        tradingCash: 0
      },
      indianStocks: [],
      globalMeta: {
        platform: '',
        accountId: '',
        lrsBank: '',
        foreignCashUsd: 0
      },
      globalStocks: [],
      wallets: [],
      insurance: [],
      physicalAssets: [],
      docMap: DEFAULT_DOC_SLOTS.map((d) => ({ ...d })),
      snapshots: [],
      hintMatrix: []
    };
  }

  function mergeWithDefaults(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      ...base,
      ...raw,
      meta: { ...base.meta, ...(raw.meta || {}) },
      profile: { ...base.profile, ...(raw.profile || {}) },
      budgets: { ...base.budgets, ...(raw.budgets || {}) },
      rbiMeta: { ...base.rbiMeta, ...(raw.rbiMeta || {}) },
      retirementMeta: { ...base.retirementMeta, ...(raw.retirementMeta || {}) },
      dematMeta: { ...base.dematMeta, ...(raw.dematMeta || {}) },
      globalMeta: { ...base.globalMeta, ...(raw.globalMeta || {}) },
      transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
      banks: Array.isArray(raw.banks) ? raw.banks : [],
      liabilities: Array.isArray(raw.liabilities) ? raw.liabilities : [],
      govtSecurities: Array.isArray(raw.govtSecurities) ? raw.govtSecurities : [],
      retirementSchemes: Array.isArray(raw.retirementSchemes) ? raw.retirementSchemes : [],
      mutualFunds: Array.isArray(raw.mutualFunds) ? raw.mutualFunds : [],
      indianStocks: Array.isArray(raw.indianStocks) ? raw.indianStocks : [],
      globalStocks: Array.isArray(raw.globalStocks) ? raw.globalStocks : [],
      wallets: Array.isArray(raw.wallets) ? raw.wallets : [],
      insurance: Array.isArray(raw.insurance) ? raw.insurance : [],
      physicalAssets: Array.isArray(raw.physicalAssets) ? raw.physicalAssets : [],
      docMap: Array.isArray(raw.docMap) && raw.docMap.length > 0 ? raw.docMap : base.docMap,
      snapshots: Array.isArray(raw.snapshots) ? raw.snapshots : [],
      hintMatrix: Array.isArray(raw.hintMatrix) ? raw.hintMatrix : []
    };
  }

  function createDemoState() {
    const ym = window.SVFormat.currentMonthISO();
    const today = window.SVFormat.todayISO();
    const soon = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);

    return mergeWithDefaults({
      schemaVersion: 1,
      meta: {
        updatedAt: new Date().toISOString(),
        lastBackupAt: '',
        usdToInr: 85.00,
        isDemo: true
      },
      profile: {
        fullName: 'Sample Family Household',
        preferredName: 'Demo Ledger',
        dob: '1988-05-14',
        primaryNominee: 'Spouse / Primary Nominee',
        pan: 'ABCDE1234F',
        govtIdLast4: '4321',
        contact: '+91-98000-00000 (Sample)',
        reviewDate: soon,
        familyNote: 'This is sample demonstration data loaded to preview charts, calculations, and the A4 printable Family Legacy Dossier. Click "Clear All Data" before entering real personal records.'
      },
      budgets: {
        groceries: 15000,
        utilities: 6000,
        housing: 22000,
        healthcare: 5000,
        transport: 6000,
        education: 8000,
        family: 7000,
        dharma: 3000,
        lifestyle: 5000,
        insurance: 4000,
        other: 3000
      },
      transactions: [
        { id: 't1', date: `${ym}-01`, type: 'income', category: 'salary', mode: 'bank', accountId: 'bk1', amount: 145000, recurring: true, notes: 'Monthly Salary Credit' },
        { id: 't2', date: `${ym}-03`, type: 'expense', category: 'housing', mode: 'bank', accountId: 'bk1', amount: 22000, recurring: true, notes: 'House Rent / Maintenance' },
        { id: 't3', date: `${ym}-05`, type: 'investment', category: 'sip', mode: 'bank', accountId: 'bk1', amount: 30000, recurring: true, notes: 'Nifty 50 & Flexi Cap SIP' },
        { id: 't4', date: `${ym}-07`, type: 'expense', category: 'groceries', mode: 'upi', accountId: 'bk1', amount: 9800, recurring: false, notes: 'Monthly Ration & Produce' },
        { id: 't5', date: `${ym}-09`, type: 'expense', category: 'utilities', mode: 'upi', accountId: 'bk1', amount: 4950, recurring: true, notes: 'Electricity, Fiber & Gas' },
        { id: 't6', date: `${ym}-11`, type: 'expense', category: 'dharma', mode: 'upi', accountId: 'bk1', amount: 2500, recurring: true, notes: 'Seva & Charity Donation' },
        { id: 't7', date: `${ym}-14`, type: 'expense', category: 'transport', mode: 'card', accountId: 'bk2', amount: 6400, recurring: false, notes: 'Fuel & Metro Pass' },
        { id: 't8', date: `${ym}-16`, type: 'expense', category: 'healthcare', mode: 'upi', accountId: 'bk1', amount: 2100, recurring: false, notes: 'Preventive Checkup' },
        { id: 't9', date: `${ym}-18`, type: 'income', category: 'dividend', mode: 'bank', accountId: 'bk2', amount: 4200, recurring: false, notes: 'Quarterly Equity Dividend' },
        { id: 't10', date: `${ym}-20`, type: 'expense', category: 'family', mode: 'bank', accountId: 'bk1', amount: 5500, recurring: true, notes: 'Parents Support' }
      ],
      banks: [
        { id: 'bk1', bankName: 'State Bank of India', branchIfsc: 'Main Branch / SBIN0000123', cif: 'DEMO-001', accountType: 'primary_savings', interestRate: 2.7, maturityDate: '', nominee: 'Primary Nominee (100%)', value: 385000 },
        { id: 'bk2', bankName: 'HDFC Bank', branchIfsc: 'City Center / HDFC0000456', cif: 'DEMO-002', accountType: 'secondary_savings', interestRate: 3.0, maturityDate: '', nominee: 'Primary Nominee (100%)', value: 145000 },
        { id: 'bk3', bankName: 'State Bank of India — PPF', branchIfsc: 'Main Branch / SBIN0000123', cif: 'DEMO-001', accountType: 'ppf', interestRate: 7.1, maturityDate: '2036-03-31', nominee: 'Primary Nominee (100%)', value: 820000 },
        { id: 'bk4', bankName: 'ICICI Fixed Deposit', branchIfsc: 'Station Rd / ICIC0000789', cif: 'DEMO-003', accountType: 'fd', interestRate: 7.25, maturityDate: soon, nominee: 'Primary Nominee (100%)', value: 400000 }
      ],
      liabilities: [
        { id: 'lb1', lender: 'SBI Home Loan (Sample)', type: 'home', principal: 2500000, interestRate: 8.5, emi: 24600, balance: 920000, notes: 'Co-owned residence loan' },
        { id: 'lb2', lender: 'HDFC Credit Card', type: 'credit_card', principal: 0, interestRate: 0, emi: 0, balance: 18500, notes: 'Current cycle — auto-pay' }
      ],
      rbiMeta: {
        rdgAccount: 'RDG-DEMO-100234',
        linkedBank: 'State Bank of India',
        nominee: 'Primary Nominee (100%)'
      },
      govtSecurities: [
        { id: 'gs1', type: 'sgb', name: 'SGB 2023-24 Series III', isin: 'IN0020230123', grams: 16, couponNotes: '2.5% semi-annual', maturityDate: '2031-12-28', value: 132000 },
        { id: 'gs2', type: 'frsb', name: 'RBI FRSB 2020 (Taxable)', isin: 'FRSB-DEMO-01', grams: 0, couponNotes: '8.05% floating semi-annual', maturityDate: '2029-07-01', value: 200000 },
        { id: 'gs3', type: 'gsec', name: '7.18% GS 2033', isin: 'IN0020230085', grams: 0, couponNotes: '7.18% semi-annual', maturityDate: '2033-08-14', value: 150000 },
        { id: 'gs4', type: 'po', name: 'Post Office NSC (VIII Issue)', isin: 'PO-NSC-DEMO', grams: 0, couponNotes: '7.7% compounded', maturityDate: '2029-04-10', value: 110000 }
      ],
      retirementMeta: {
        npsPran: '1100-DEMO-0001',
        epfUan: '1009-DEMO-0002',
        portal: 'Protean CRA / EPFO Unified Portal',
        choice: 'Active Choice (E-50, C-30, G-20)',
        nominee: 'Primary Nominee (100%)'
      },
      retirementSchemes: [
        { id: 'rt1', scheme: 'NPS Tier I — Scheme E (Equity)', allocation: 50, value: 480000 },
        { id: 'rt2', scheme: 'NPS Tier I — Scheme C (Corporate)', allocation: 30, value: 288000 },
        { id: 'rt3', scheme: 'NPS Tier I — Scheme G (Govt Bonds)', allocation: 20, value: 192000 },
        { id: 'rt4', scheme: 'EPF + VPF Balance', allocation: 0, value: 1150000 }
      ],
      mutualFunds: [
        { id: 'mf1', amc: 'Parag Parikh Flexi Cap Direct Growth', rta: 'CAMS', folio: 'DEMO-101/22', plan: 'Direct Growth', units: 7650.25, invested: 480000, currentValue: 642000, digilocker: true, tag: 'Core' },
        { id: 'mf2', amc: 'UTI Nifty 50 Index Direct Growth', rta: 'KFintech', folio: 'DEMO-202/15', plan: 'Direct Growth', units: 2840.10, invested: 350000, currentValue: 448000, digilocker: true, tag: 'Index' },
        { id: 'mf3', amc: 'HDFC Short Term Debt Direct Growth', rta: 'CAMS', folio: 'DEMO-303/88', plan: 'Direct Growth', units: 6120.00, invested: 180000, currentValue: 206000, digilocker: false, tag: 'Debt' }
      ],
      dematMeta: {
        brokerName: 'Zerodha Broking (Sample)',
        clientCode: 'DM0001',
        boId: '1208160000000001',
        depository: 'CDSL',
        dematEtfValue: 95000,
        tradingCash: 18500
      },
      indianStocks: [
        { id: 'st1', ticker: 'HDFCBANK', qty: 120, avgPrice: 1520, currentPrice: 1715 },
        { id: 'st2', ticker: 'TCS', qty: 45, avgPrice: 3420, currentPrice: 4120 },
        { id: 'st3', ticker: 'INFY', qty: 90, avgPrice: 1410, currentPrice: 1840 },
        { id: 'st4', ticker: 'ITC', qty: 250, avgPrice: 365, currentPrice: 472 }
      ],
      globalMeta: {
        platform: 'Interactive Brokers / GIFT City (Sample)',
        accountId: 'U-DEMO-99',
        lrsBank: 'HDFC Bank LRS',
        foreignCashUsd: 420.50
      },
      globalStocks: [
        { id: 'gl1', ticker: 'VOO', qty: 6.5, avgPriceUsd: 418.00, currentPriceUsd: 525.40 },
        { id: 'gl2', ticker: 'AAPL', qty: 10.25, avgPriceUsd: 172.50, currentPriceUsd: 229.80 },
        { id: 'gl3', ticker: 'MSFT', qty: 4.0, avgPriceUsd: 358.00, currentPriceUsd: 432.10 }
      ],
      wallets: [
        { id: 'wl1', name: 'UPI Lite (SBI)', handle: 'demo@sbi', linkedBank: 'State Bank of India', status: 'Active', directBank: false, notes: 'PIN-less small payments', balance: 1850 },
        { id: 'wl2', name: 'Digital Rupee (e₹)', handle: 'erupi-demo', linkedBank: 'State Bank of India', status: 'Active', directBank: false, notes: 'RBI CBDC wallet', balance: 1200 },
        { id: 'wl3', name: 'PayPal Balance', handle: 'demo@example.org', linkedBank: 'HDFC Bank', status: 'Active', directBank: false, notes: 'Freelance receipts (INR eq.)', balance: 14500 },
        { id: 'wl4', name: 'BHIM UPI (Primary)', handle: 'demo@upi', linkedBank: 'State Bank of India', status: 'Active', directBank: true, notes: 'Direct bank-linked — excluded from Net Worth to prevent double-counting', balance: 0 }
      ],
      insurance: [
        { id: 'in1', insurer: 'HDFC Life Term Plan', policyNo: 'TL-DEMO-8801', type: 'term', sumAssured: 15000000, premium: 22400, renewalDate: soon, nominee: 'Primary Nominee (100%)' },
        { id: 'in2', insurer: 'Star / Niva Family Floater', policyNo: 'HL-DEMO-4412', type: 'health', sumAssured: 1500000, premium: 28500, renewalDate: '2027-06-15', nominee: 'Spouse & Parents' }
      ],
      physicalAssets: [
        { id: 'pa1', name: 'Family Gold Coins / Jewellery', category: 'gold', notes: 'Bank locker #14', value: 420000 },
        { id: 'pa2', name: 'Household Cash Reserve', category: 'cash', notes: 'Home safe emergency cash', value: 25000 }
      ],
      docMap: [
        { id: 'doc_id', category: 'identity', location: 'Steel Almirah — Folder A', digitalPath: 'Offline USB Drive / IDs', notes: 'Aadhaar, PAN, Passport' },
        { id: 'doc_will', category: 'legal', location: 'Bank Locker #14 + Advocate copy', digitalPath: 'Encrypted Backup', notes: 'Signed copy' },
        { id: 'doc_bank', category: 'bank', location: 'Steel Almirah — Folder B', digitalPath: 'Local PDF Archive', notes: 'PPF Passbook & FD receipts' },
        { id: 'doc_ret', category: 'rbi_nps', location: 'Steel Almirah — Folder C', digitalPath: 'DigiLocker + Local PDF', notes: 'NPS e-PRAN, EPF Passbook, CMR' },
        { id: 'doc_ins', category: 'insurance', location: 'Steel Almirah — Folder D', digitalPath: 'Email + Local PDF', notes: 'Term & Health policy booklets' },
        { id: 'doc_global', category: 'global', location: 'Steel Almirah — Folder E', digitalPath: 'Local Encrypted Folder', notes: 'Annual Form 1042-S & LRS logs' },
        { id: 'doc_contact', category: 'trusted', location: 'Family Diary Page 1', digitalPath: 'Phone Contacts', notes: 'CA & Trusted Elder Brother' }
      ],
      snapshots: [
        { id: 'sn1', date: '2026-03-31', assets: 6350000, liabilities: 1080000, netWorth: 5270000, usdToInr: 83.20, notes: 'FY26 Year-End Review' },
        { id: 'sn2', date: '2026-06-30', assets: 6780000, liabilities: 1020000, netWorth: 5760000, usdToInr: 83.75, notes: 'Q1 Review' },
        { id: 'sn3', date: '2026-09-30', assets: 7190000, liabilities: 970000, netWorth: 6220000, usdToInr: 84.10, notes: 'Q2 Review' },
        { id: 'sn4', date: today, assets: 7672003.25, liabilities: 938500, netWorth: 6733503.25, usdToInr: 85.00, notes: 'Sample Current Review' }
      ],
      hintMatrix: [
        { id: 'hm1', portal: 'SBI Internet Banking', userHint: 'Primary email prefix + dob-free alias', loginHint: 'Sacred river + first home year', txnHint: 'Old childhood nickname + symbol', otpInfo: 'Primary SIM + onlinesbi.sbi' },
        { id: 'hm2', portal: 'MFCentral / CAMS', userHint: 'Registered personal Gmail', loginHint: 'Same passphrase pattern as password book #2', txnHint: 'OTP only', otpInfo: 'Primary SIM + mfcentral.com' }
      ]
    });
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        db.close();
        resolve(req.result);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  }

  async function idbSet(key, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => {
        db.close();
        resolve(true);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  }

  async function loadState() {
    try {
      const saved = await idbGet(STATE_KEY);
      if (saved) return mergeWithDefaults(saved);
    } catch {
      // Fallback to localStorage if IndexedDB blocked
      try {
        const ls = localStorage.getItem(STATE_KEY);
        if (ls) return mergeWithDefaults(JSON.parse(ls));
      } catch {
        // ignore
      }
    }
    return createEmptyState();
  }

  async function saveState(state) {
    state.meta.updatedAt = new Date().toISOString();
    try {
      await idbSet(STATE_KEY, state);
      return true;
    } catch {
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    }
  }

  // Preferences in localStorage
  const PREFS = {
    LANG: 'sv_lang',
    THEME: 'sv_theme',
    HIDE_BALANCES: 'sv_hide_balances',
    BANNER_DISMISSED: 'sv_banner_dismissed',
    VAULT_VERIFIER: 'sv_vault_verifier',
    GRAYSCALE: 'sv_grayscale',
    SIDEBAR_COLLAPSED: 'sv_sidebar_collapsed'
  };

  function getPref(key, fallback = '') {
    try {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function setPref(key, value) {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, String(value));
      }
    } catch {
      // ignore storage quota errors
    }
  }

  function countRecords(state) {
    return (
      state.transactions.length +
      state.banks.length +
      state.liabilities.length +
      state.govtSecurities.length +
      state.retirementSchemes.length +
      state.mutualFunds.length +
      state.indianStocks.length +
      state.globalStocks.length +
      state.wallets.length +
      state.insurance.length +
      state.physicalAssets.length +
      state.snapshots.length +
      state.hintMatrix.length
    );
  }

  return {
    DB_NAME,
    DEFAULT_CATEGORIES,
    PREFS,
    createEmptyState,
    createDemoState,
    mergeWithDefaults,
    loadState,
    saveState,
    getPref,
    setPref,
    countRecords
  };
})();
