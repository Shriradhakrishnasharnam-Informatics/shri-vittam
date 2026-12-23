/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Portfolio Computation & Offline Financial Calculators
   ========================================================================== */

window.SVCalc = (() => {
  const n = (v) => window.SVFormat.toNum(v);

  function computeMonthCashflow(state, ym) {
    let income = 0;
    let expense = 0;
    let investment = 0;
    const spentByCategory = {};

    for (const tx of state.transactions) {
      if (!tx.date || !tx.date.startsWith(ym)) continue;
      const amt = n(tx.amount);
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'expense') {
        expense += amt;
        spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + amt;
      } else if (tx.type === 'investment') {
        investment += amt;
      }
    }

    const netSavings = income - expense;
    const savingsRate = income > 0 ? (netSavings / income) * 100 : 0;

    return { income, expense, investment, netSavings, savingsRate, spentByCategory };
  }

  function computeSummary(state, selectedMonth) {
    const fx = Math.max(0.01, n(state.meta.usdToInr) || 85);

    // 1. Banking, PPF & Fixed Deposits
    const bankingTotal = state.banks.reduce((s, b) => s + n(b.value), 0);
    const liquidBankTotal = state.banks
      .filter((b) => b.accountType === 'primary_savings' || b.accountType === 'secondary_savings')
      .reduce((s, b) => s + n(b.value), 0);

    // 2. Government Securities & RBI Retail Direct
    const govtTotal = state.govtSecurities.reduce((s, g) => s + n(g.value), 0);

    // 3. Retirement & Pension
    const retirementTotal = state.retirementSchemes.reduce((s, r) => s + n(r.value), 0);

    // 4. Mutual Funds (Direct / SOA)
    let mfInvested = 0;
    let mfCurrent = 0;
    for (const m of state.mutualFunds) {
      mfInvested += n(m.invested);
      mfCurrent += n(m.currentValue);
    }
    const mfPnl = mfCurrent - mfInvested;
    const mfReturnPct = mfInvested > 0 ? (mfPnl / mfInvested) * 100 : 0;

    // 5. Indian Equities, ETFs & Demat
    let stockInvested = 0;
    let stockCurrent = 0;
    for (const st of state.indianStocks) {
      stockInvested += n(st.qty) * n(st.avgPrice);
      stockCurrent += n(st.qty) * n(st.currentPrice);
    }
    const dematEtf = n(state.dematMeta.dematEtfValue);
    const tradingCash = n(state.dematMeta.tradingCash);
    const equitiesTotal = stockCurrent + dematEtf + tradingCash;
    const stockPnl = stockCurrent - stockInvested;
    const stockReturnPct = stockInvested > 0 ? (stockPnl / stockInvested) * 100 : 0;

    // 6. International / GIFT City (USD -> INR)
    let globalInvestedUsd = 0;
    let globalCurrentUsd = 0;
    for (const gl of state.globalStocks) {
      globalInvestedUsd += n(gl.qty) * n(gl.avgPriceUsd);
      globalCurrentUsd += n(gl.qty) * n(gl.currentPriceUsd);
    }
    const foreignCashUsd = n(state.globalMeta.foreignCashUsd);
    const globalTotalUsd = globalCurrentUsd + foreignCashUsd;
    const globalTotalInr = globalTotalUsd * fx;
    const globalPnlUsd = globalCurrentUsd - globalInvestedUsd;
    const globalReturnPct = globalInvestedUsd > 0 ? (globalPnlUsd / globalInvestedUsd) * 100 : 0;

    // 7. Digital Wallets & Gateways (excluding direct-bank linked UPI apps!)
    const walletsTotal = state.wallets
      .filter((w) => !w.directBank)
      .reduce((s, w) => s + n(w.balance), 0);

    // 8. Physical / Custom Assets
    const physicalTotal = state.physicalAssets.reduce((s, p) => s + n(p.value), 0);

    // Liabilities
    const liabilitiesTotal = state.liabilities.reduce((s, l) => s + n(l.balance), 0);

    const allocation = [
      { key: 'ac_banking', color: 'var(--chart-1)', hex: '#B84315', value: bankingTotal },
      { key: 'ac_govt', color: 'var(--chart-2)', hex: '#1F4E79', value: govtTotal },
      { key: 'ac_retirement', color: 'var(--chart-3)', hex: '#0E6B4D', value: retirementTotal },
      { key: 'ac_mf', color: 'var(--chart-4)', hex: '#8A6112', value: mfCurrent },
      { key: 'ac_equities', color: 'var(--chart-5)', hex: '#433D6B', value: equitiesTotal },
      { key: 'ac_global', color: 'var(--chart-6)', hex: '#007782', value: globalTotalInr },
      { key: 'ac_wallets', color: 'var(--chart-7)', hex: '#6E4A36', value: walletsTotal },
      { key: 'ac_physical', color: 'var(--chart-8)', hex: '#5A6470', value: physicalTotal }
    ];

    const totalAssets = allocation.reduce((s, a) => s + a.value, 0);
    allocation.forEach((a) => {
      a.share = totalAssets > 0 ? (a.value / totalAssets) * 100 : 0;
    });

    const netWorth = totalAssets - liabilitiesTotal;

    // Combined MF + Stock + Global investment metrics
    const combinedInvested = mfInvested + stockInvested + globalInvestedUsd * fx;
    const combinedHoldingsCurrent = mfCurrent + stockCurrent + globalCurrentUsd * fx;
    const combinedTotalValue = mfCurrent + equitiesTotal + globalTotalInr;
    const combinedPnl = combinedHoldingsCurrent - combinedInvested;
    const combinedReturnPct = combinedInvested > 0 ? (combinedPnl / combinedInvested) * 100 : 0;

    // Cashflow & Emergency Runway
    const ym = selectedMonth || window.SVFormat.currentMonthISO();
    const cf = computeMonthCashflow(state, ym);
    const liquidReserve = liquidBankTotal + walletsTotal + tradingCash;
    const runwayMonths = cf.expense > 0 ? liquidReserve / cf.expense : null;

    return {
      fx,
      bankingTotal,
      liquidBankTotal,
      govtTotal,
      retirementTotal,
      mfInvested,
      mfCurrent,
      mfPnl,
      mfReturnPct,
      stockInvested,
      stockCurrent,
      stockPnl,
      stockReturnPct,
      dematEtf,
      tradingCash,
      equitiesTotal,
      globalInvestedUsd,
      globalCurrentUsd,
      globalPnlUsd,
      globalReturnPct,
      foreignCashUsd,
      globalTotalUsd,
      globalTotalInr,
      walletsTotal,
      physicalTotal,
      liabilitiesTotal,
      totalAssets,
      netWorth,
      allocation,
      combinedInvested,
      combinedHoldingsCurrent,
      combinedTotalValue,
      combinedPnl,
      combinedReturnPct,
      cashflow: cf,
      liquidReserve,
      runwayMonths
    };
  }

  // ---- Offline Indian Financial Calculators ----

  function calcSIP({ monthly, stepUpPct, annualRatePct, years }) {
    const mStart = Math.max(0, n(monthly));
    const step = Math.max(0, n(stepUpPct)) / 100;
    const r = Math.max(0, n(annualRatePct)) / 100 / 12;
    const yrs = Math.max(1, Math.min(50, Math.round(n(years))));

    let corpus = 0;
    let invested = 0;
    let currentMonthly = mStart;

    for (let y = 1; y <= yrs; y++) {
      for (let m = 1; m <= 12; m++) {
        invested += currentMonthly;
        corpus = (corpus + currentMonthly) * (1 + r);
      }
      currentMonthly *= (1 + step);
    }

    return {
      invested,
      gain: Math.max(0, corpus - invested),
      maturity: corpus
    };
  }

  function calcPPF({ annualDeposit, annualRatePct, years }) {
    const dep = Math.max(0, Math.min(150000, n(annualDeposit)));
    const r = Math.max(0, n(annualRatePct)) / 100;
    const yrs = Math.max(1, Math.min(50, Math.round(n(years))));

    let balance = 0;
    let invested = 0;
    for (let y = 1; y <= yrs; y++) {
      invested += dep;
      balance = (balance + dep) * (1 + r);
    }

    return {
      invested,
      interest: Math.max(0, balance - invested),
      maturity: balance
    };
  }

  function calcFDRD({ mode, amount, annualRatePct, years, compounding }) {
    const amt = Math.max(0, n(amount));
    const r = Math.max(0, n(annualRatePct)) / 100;
    const yrs = Math.max(0.25, Math.min(40, n(years)));
    const freq = compounding === 'monthly' ? 12 : compounding === 'yearly' ? 1 : 4;

    if (mode === 'rd') {
      const months = Math.round(yrs * 12);
      const invested = amt * months;
      let maturity = 0;
      for (let m = 0; m < months; m++) {
        const remYears = (months - m) / 12;
        maturity += amt * Math.pow(1 + r / freq, freq * remYears);
      }
      return {
        invested,
        interest: Math.max(0, maturity - invested),
        maturity
      };
    }

    const maturity = amt * Math.pow(1 + r / freq, freq * yrs);
    return {
      invested: amt,
      interest: Math.max(0, maturity - amt),
      maturity
    };
  }

  function calcEMI({ loanAmount, annualRatePct, years }) {
    const p = Math.max(0, n(loanAmount));
    const r = Math.max(0, n(annualRatePct)) / 100 / 12;
    const months = Math.max(1, Math.round(n(years) * 12));

    let emi = 0;
    if (r === 0) {
      emi = p / months;
    } else {
      const factor = Math.pow(1 + r, months);
      emi = (p * r * factor) / (factor - 1);
    }
    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - p);

    return { emi, totalInterest, totalPayment, principal: p };
  }

  function calcEmergencyFund({ monthlyEssential, targetMonths, currentLiquid }) {
    const ess = Math.max(0, n(monthlyEssential));
    const mos = Math.max(1, n(targetMonths));
    const curr = Math.max(0, n(currentLiquid));
    const target = ess * mos;
    const gap = curr - target; // negative = shortfall, positive = surplus
    const readiness = target > 0 ? Math.min(100, (curr / target) * 100) : 0;
    const rawPct = target > 0 ? (curr / target) * 100 : 0;

    return { target, gap, readiness, rawPct, currentLiquid: curr };
  }

  return {
    computeMonthCashflow,
    computeSummary,
    calcSIP,
    calcPPF,
    calcFDRD,
    calcEMI,
    calcEmergencyFund
  };
})();
