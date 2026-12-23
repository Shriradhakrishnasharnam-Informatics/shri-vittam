# Shri Vittam | श्री वित्तम्

**Privacy-First, Offline-First Personal Finance Ledger and Budget Management PWA**

[![Live Application](https://img.shields.io/badge/Live_App-GitHub_Pages-B45309?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-vittam/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E1B4B?style=for-the-badge)](./LICENSE)
[![Architecture: Offline First](https://img.shields.io/badge/PWA-100%25_Offline-0F766E?style=for-the-badge)](#privacy-and-offline-architecture)
[![Languages](https://img.shields.io/badge/UI-हिन्दी_%7C_English_%7C_संस्कृतम्-4C1D95?style=for-the-badge)](#trilingual-localization)

**Live Application:** [https://shriradhakrishnasharnam-informatics.github.io/shri-vittam/](https://shriradhakrishnasharnam-informatics.github.io/shri-vittam/)

---

## Executive Overview

**Shri Vittam** is an open-source, offline-first Progressive Web App engineered for disciplined personal accounting, monthly budgeting, and long-term asset tracking. Designed as a transparent alternative to ad-supported finance apps, it operates entirely on the user's device without exposing financial records to external servers, SMS scrapers, or commercial data brokers.

---

## Core Capabilities

* **Structured Transaction Ledger:** Log income, expenses, and internal transfers with customizable categories, payment modes, tags, and balance reconciliation checks.
* **Monthly Budgeting and Cash-Flow Analytics:** Define category-level monthly envelopes, monitor budget utilization, and review net savings trends through locally rendered charts and summaries.
* **Savings and Portfolio Tracking:** Maintain structured records for recurring savings, fixed-income instruments, retirement accounts, and personal investment watchlists with custom screening notes.
* **Portable Financial Records:** Export transaction histories to `.csv` for spreadsheet auditing and generate complete `.json` archives for offline backup and device migration.
* **Accessible Cross-Device Design:** Responsive layout optimized for smartphones, 12-inch tablets, and desktops, featuring Unicode Devanagari typography (`Noto Serif Devanagari` and `Noto Sans Devanagari`), Light and Dark modes, and high-contrast legibility in Grayscale display mode.

---

## Trilingual Localization

Every navigation control, ledger label, category preset, date, and weekday switches instantaneously via a persistent top-bar selector:

* **हिन्दी (Hindi)**
* **English**
* **संस्कृतम् (Classical Sanskrit)**

---

## Privacy and Offline Architecture

* **No Credential Harvesting:** Shri Vittam never requests banking passwords, UPI PINs, account credentials, or automated SMS read permissions.
* **Zero Ads and Zero Trackers:** Free of third-party analytics, behavioral telemetry, and mandatory login walls.
* **Device-Only Persistence:** All ledger entries, budgets, and preferences reside strictly in local **IndexedDB (`SRK_Vittam_DB`)** and `localStorage`.
* **Installable Progressive Web App:** Uses a versioned Service Worker (`sw.js`) and relative paths for reliable offline execution. Open the live URL in Chrome, Edge, or Firefox and select **Install App** or **Add to Home Screen**.

---

## Disclaimer

Shri Vittam is an independent personal record-keeping and analytical utility. It does not provide regulated financial, investment, accounting, or tax advice. Users are responsible for maintaining periodic offline backups of their local data.

---

## Local Deployment

No build pipeline or backend server is required to run Shri Vittam locally:

```bash
git clone [https://github.com/Shriradhakrishnasharnam-Informatics/shri-vittam.git](https://github.com/Shriradhakrishnasharnam-Informatics/shri-vittam.git)
cd shri-vittam
python3 -m http.server 8000
