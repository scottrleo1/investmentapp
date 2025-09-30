# Retirement Planner – PRD Draft (Web App, TypeScript/Next.js)

## Vision

A **local-first, private web app** inspired by Personal Capital, tailored to Scott’s retirement and financial planning.
It ingests snapshots from Fidelity Full View, tracks balances over time, connects to institutions for detail if needed, and powers simulations (cash-flows, Monte Carlo, Roth conversions, SS, RMDs, healthcare).

---

## Phased Delivery Plan

### **Phase 0 – Foundation & Snapshot Dashboard (MVP)** ✅

* ~~Upload CSV/paste table → store snapshot in SQLite (via Prisma).~~
* ~~Show **net worth headline**.~~
* ~~Pie charts by **account type** and **institution**.~~
* ~~Account list table with **login links** for each institution.~~
* ~~Net worth over time chart.~~

### **Phase 0.1 – Account Management (Critical Foundation)**

**Concept:** Accounts and liabilities are **persistent entities** that live in the database. You manage them over time by updating balances, not re-creating them.

**Features:**
* **Add Account/Liability Form**
  - Name, Institution, Type (dropdown), Login URL
  - Category: Asset or Liability
  - Asset types: 401k, IRA, Roth IRA, Taxable Brokerage, 529, Cash, Real Estate, Vehicle, Other
  - Liability types: Mortgage, Car Loan, Credit Card, Student Loan, Other
  - Current balance field
* **Edit Account**
  - Click account row to open edit modal
  - Update any field (name, institution, type, balance, login URL)
  - Save changes persist in database
* **Delete Account**
  - Remove account (with confirmation)
  - Historical snapshots remain for record-keeping
* **Clickable Login Links**
  - Each account row has clickable link icon
  - Opens institution login page in new tab
* **Import from Text File** (future)
  - Bulk import account details from structured text file you provide

**Database Schema Update:**
* Add `category` field: 'asset' | 'liability'
* Add `isActive` boolean (for soft deletes)
* Keep snapshot history tied to account_id

### **Phase 0.5 – Asset Allocation View**

* Manual input field for **asset class per account** (US Stocks, Intl, Bonds, Cash).
* Add allocation editing in account management form
* Aggregate → pie chart of allocation.
* Future: drift vs target allocation.

### **Phase 1 – Deterministic Planner Core**

* Inputs: retirement age, life expectancy, spending, inflation, return presets.
* Year-by-year balances, contributions, withdrawals.
* Taxes v1 (federal, std deduction, CG buckets).
* One-Time Events: inheritance, home sale, wedding, large purchases.
* Charts: Income vs spending, projected balances.

### **Phase 2 – Monte Carlo Simulation**

* 1k+ randomized return paths (web worker).
* Success probability gauge.
* Percentile ribbons, scenario comparisons.

### **Phase 3 – Roth Conversion Lab**

* Manual what-if conversions.
* Optimizer v1: fill-to-bracket, IRMAA caps.
* Charts: lifetime taxes, Roth vs Trad balances, Medicare premiums.

### **Phase 3.5 – Advanced Tax Modeling**

* Expand tax engine in TypeScript:

  * Capital gains tax-loss harvesting.
  * AMT triggers.
  * State overlays (start with Ohio).

### **Phase 4 – Social Security & RMDs**

* SS claiming optimizer.
* RMD schedule (SECURE 2.0).
* Integrate into projections.

### **Phase 5 – Healthcare & Guardrails**

* Healthcare inflation, Medicare premiums, LTC.
* Withdrawal strategies: Fixed, Guardrails, VPW.
* Stress testing.

### **Phase 6 – Reports, Scenario Compare, & Polish**

* Scenario comparison overlays (2–3 scenarios in one chart).
* Export PDF/Excel reports.
* Custom dashboards, tooltips, dark mode.

---

## Data Snapshot (Sept-29-2025)

| Institution      | Account                     | Type              | Balance        |
| ---------------- | --------------------------- | ----------------- | -------------- |
| Fidelity         | SEALED AIR 401K & PS        | 401k Pre-Tax      | $445,733       |
| Janney           | college                     | Taxable Brokerage | $167,876       |
| Janney           | leonard2                    | Taxable Brokerage | $405,553       |
| UBS              | Joint Acct                  | Taxable Joint     | $856,431       |
| UBS              | Scott IRA                   | Traditional IRA   | $122,321       |
| Voya             | DuBois Chem Retirement Plan | 401k Pre-Tax      | $805,244       |
| Upromise         | Caleb 529                   | 529 Plan          | $42,123        |
| Upromise         | Elliot 529                  | 529 Plan          | $80,646        |
| Upromise         | Sophia 529                  | 529 Plan          | $75,674        |
| **Total Assets** |                             |                   | **$3,001,601** |

---

## Wireframes (Text Sketches)

### **Dashboard (Phase 0 + 0.5)**

```
 ---------------------------------------------------------------------
|                   RETIREMENT PLANNER DASHBOARD                      |
 ---------------------------------------------------------------------
|  Net Worth: $3,001,601                     As of: Sep 29, 2025      |
|  [Upload Snapshot]   [View Planner]   [Roth Lab]   [Reports]        |
 ---------------------------------------------------------------------
|                        Net Worth Breakdown                          |
|---------------------------------------------------------------------|
|  Pie Chart (by Account Type)        |  Pie Chart (by Institution)   |
|  Pie Chart (by Asset Allocation)    |                               |
 ---------------------------------------------------------------------
|                        Net Worth Over Time                          |
|---------------------------------------------------------------------|
|   Line chart showing snapshots (each upload)                        |
 ---------------------------------------------------------------------
|                             Accounts                                |
|---------------------------------------------------------------------|
|  Account Name | Institution | Type | Balance | Login                 |
|---------------|-------------|------|---------|-------                |
| SEALED AIR 401K & PS | Fidelity | 401k | 445,733 | [↗]               |
| DuBois Ret Plan      | Voya     | 401k | 805,244 | [↗]               |
| Scott IRA            | UBS      | IRA  | 122,321 | [↗]               |
| Joint Acct           | UBS      | Joint| 856,431 | [↗]               |
| leonard2             | Janney   | Tax  | 405,553 | [↗]               |
| college              | Janney   | Tax  | 167,876 | [↗]               |
| Caleb 529            | Upromise | 529  | 42,123  | [↗]               |
| Elliot 529           | Upromise | 529  | 80,646  | [↗]               |
| Sophia 529           | Upromise | 529  | 75,674  | [↗]               |
 ---------------------------------------------------------------------
```

### **Planner (Phase 1)**

* Inputs (retirement age, spending, inflation, presets, one-time events).
* Charts: Income vs Expenses, Projected balances, Key metrics.

### **Monte Carlo (Phase 2)**

* Success probability gauge.
* Percentile ribbon chart.
* Scenario compare cards.

### **Roth Conversion Lab (Phase 3)**

* Controls: sliders, bracket fill, IRMAA alerts.
* Charts: lifetime taxes, Roth vs Trad balances, Medicare premiums.

### **Advanced Tax Modeling (Phase 3.5)**

* Toggles for harvesting, AMT, state rules.
* Charts: effective tax rate vs income.

### **Social Security & RMDs (Phase 4)**

* SS input + claiming toggle.
* Claiming strategy comparison.
* RMD schedule table.

### **Healthcare & Guardrails (Phase 5)**

* Inputs: healthcare inflation, LTC toggle, withdrawal method.
* Charts: stress tests, guardrail adjustments.

### **Scenario Compare & Reports (Phase 6)**

* Overlay charts for scenarios.
* Side-by-side metrics.
* Export: PDF, Excel.

---

## Tech Stack (No Python)

**Frontend**

* Next.js (TypeScript, App Router)
* Tailwind CSS + shadcn/ui
* Plotly.js for charts
* Papa Parse for CSV ingestion
* Web Workers for heavy calc (Monte Carlo, optimizers)

**Backend (inside Next.js)**

* API routes / server actions
* SQLite via Prisma or Drizzle ORM
* Local DB file (`./data/retire_plan.db`)

**Deployment**

* Local run: `npm run dev`
* Optional: Docker container for portability

---

## API Routes

**Phase 0.1 - Account Management:**
* `GET /api/accounts` – list all accounts (assets + liabilities)
* `POST /api/accounts` – create new account
* `PUT /api/accounts/:id` – update account
* `DELETE /api/accounts/:id` – soft delete account
* `POST /api/accounts/:id/balance` – update balance (creates new snapshot)

**Phase 0+:**
* `GET /api/dashboard` – dashboard rollup data ✅
* `POST /api/snapshots` – ingest bulk snapshot
* `GET /api/snapshots` – list snapshots
* `GET /api/timeseries/networth` – net worth trend

**Future Phases:**
* `POST /api/planner/deterministic` – deterministic projection
* `POST /api/planner/montecarlo` – Monte Carlo simulation
* `POST /api/roth/optimize` – Roth optimizer
* `POST /api/events` – add one-time event

---

## Roadmap (Updated)

* **Week 1:** Phase 0 Dashboard ✅
* **Week 1-2:** Phase 0.1 Account Management ✅
* **Weeks 2–5:** Phase 1 Planner Core (+ one-time events) 👈
* **Weeks 5–6:** Phase 2 Monte Carlo
* **Weeks 7–8:** Phase 3 Roth Lab
* **Weeks 8–9:** Phase 3.5 Advanced Tax Modeling
* **Weeks 9–10:** Phase 4 SS & RMDs
* **Weeks 11–12:** Phase 5 Healthcare & Guardrails
* **Later:** Phase 0.5 Asset Allocation (deferred)
* **Ongoing:** Phase 6 Reports & Polish

---

## Key Concepts

**Accounts are persistent:**
- You add an account once (e.g., "UBS Joint Account")
- Every time you update the balance, a new snapshot is created
- Historical snapshots preserve your net worth timeline
- Login URLs stored with accounts for easy access

**Assets vs Liabilities:**
- **Assets:** Things you own (investments, cash, property, vehicles)
- **Liabilities:** Things you owe (mortgages, loans, credit cards)
- **Net Worth = Total Assets - Total Liabilities**

---
