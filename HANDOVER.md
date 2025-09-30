# Retirement Planner - Development Handover

## 📍 Current Status

**Date:** September 30, 2025
**Phase:** 1 - Planner Core (IN PROGRESS - Planner Interface Complete)
**Server:** Running on http://localhost:3001

---

## ✅ What's Been Completed

### Phase 0 - Foundation & Dashboard (COMPLETE)
- ✅ Next.js 14 + TypeScript web app
- ✅ Prisma + SQLite database
- ✅ Dashboard with net worth display ($3,012,686.68)
- ✅ Pie charts (by account type & institution)
- ✅ Net worth over time chart
- ✅ Accounts table with clickable login links

### Phase 0.1 - Account Management (COMPLETE)
- ✅ **Add Account** - Manual form with asset/liability toggle
- ✅ **Edit Account** - Click pencil icon on any account row
- ✅ **Delete Account** - Click trash icon (soft delete)
- ✅ **CSV Import** - Fidelity Full View format parser
- ✅ **Archive Functionality** - Processed CSVs moved to `archive/` folder
- ✅ Database schema with `category` (asset/liability) and `isActive` fields
- ✅ Login URLs from `accounts.txt` (UBS, Voya, Fidelity, Janney, PNC, Upromise)
- ✅ Net Worth = Total Assets - Total Liabilities calculation

### Phase 1 - Planner Core (IN PROGRESS)
- ✅ **Planner Interface** - Comprehensive input form at `/planner`
- ✅ **Personal Information Section**
  - Names, ages, retirement ages for you and spouse
  - Annual compensation (pre-tax) for both
  - Expected annual increase percentage for both
  - Life expectancy planning horizon
- ✅ **Children & College Planning Section**
  - Add/remove multiple children
  - Current age, college start age, years of college
  - Annual cost estimates (in today's dollars)
- ✅ **Financial Assumptions Section**
  - Current and retirement annual spending
  - Inflation rate (default 2.5%)
  - Pre-retirement return (default 7%)
  - Post-retirement return (default 5%)
- ✅ **One-Time Events Section**
  - Add custom events (inheritance, home sale, large purchases)
  - Specify year, amount, and type (income/expense)
- ✅ **Database Persistence**
  - All planner configuration saved to database
  - Auto-loads saved configuration on page load
  - Tables: `planner_configs`, `children`, `one_time_events`, `scenarios`
- ✅ **API Endpoints**
  - `GET /api/planner/config` - Load configuration
  - `POST /api/planner/config` - Save configuration
- ⏳ **Projection Engine** - Not yet implemented
- ⏳ **Visualization Charts** - Not yet implemented

---

## 🗂️ Current Data State

**Database:** `data/retire_plan.db` - **FRESHLY RESET** (empty, ready for CSV import)

**Last CSV Export:** `Net worth summary_Sep-29-2025 at 7.46.09 PM.csv`

**Expected Accounts (11 total):**
1. PNC Performance Checking - $139,375 (Cash) ✨ NEW
2. PNC Mortgage - ($129,085) (Liability) ✨ NEW
3. Fidelity SEALED AIR 401K - $446,528
4. Janney college - $167,876
5. Janney leonard2 - $405,553
6. UBS Joint Acct - $856,431
7. UBS Scott IRA - $122,321
8. Voya DuBois Chemicals - $805,244
9. Upromise Caleb 529 - $42,123
10. Upromise Elliot 529 - $80,646
11. Upromise Sophia 529 - $75,674

**Total Assets:** $3,141,771.68
**Total Liabilities:** $129,085.00
**Net Worth:** $3,012,686.68

---

## 🎯 Next Steps (IMMEDIATE)

### 1. Complete Planner Data Entry
1. Go to http://localhost:3001/planner
2. Fill in all personal information (ages, compensation, retirement ages)
3. Add children with college details
4. Set financial assumptions
5. Add any one-time events
6. Click "Save Configuration" to persist data

### 2. Build Projection Engine (Next Development Phase)
Create `lib/planner.ts` with core projection logic:
- Year-by-year cash flow calculations
- Handle pre-retirement contributions
- Handle post-retirement withdrawals
- Apply growth rates and inflation
- Basic tax calculations (federal, standard deduction, capital gains)
- Integrate one-time events into timeline
- Calculate college costs from children data

---

## 📋 What's Next - Phase 1 (Planner Core - Continued)

**Reference:** See `scotts_retirement_planning_app_high_level_plan_iterative_roadmap.md` Phase 1

**Status:** Input interface is COMPLETE. Next: Build the calculation engine.

**Remaining Goals:**
- ⏳ Build deterministic projection engine (`lib/planner.ts`)
- ⏳ Create API endpoint `/api/planner/projection` to run calculations
- ⏳ Year-by-year cash flow projections
- ⏳ Tax calculations v1 (federal, standard deduction, capital gains brackets)
- ⏳ Integrate compensation with annual increases
- ⏳ Calculate college costs from children data
- ⏳ Apply one-time events to timeline
- ⏳ Charts: Income vs spending, projected balances over time
- ⏳ Display projection results on planner page

**Note:** Phase 0.5 (Asset Allocation) has been deferred to later

---

## 🗺️ Overall Roadmap

See full plan: `scotts_retirement_planning_app_high_level_plan_iterative_roadmap.md`

- ✅ **Week 1:** Phase 0 Dashboard
- ✅ **Week 1-2:** Phase 0.1 Account Management
- 🔄 **Weeks 2–5:** Phase 1 Planner Core (input interface complete, projection engine next)
- **Weeks 5–6:** Phase 2 Monte Carlo
- **Weeks 7–8:** Phase 3 Roth Lab
- **Weeks 8–9:** Phase 3.5 Advanced Tax
- **Weeks 9–10:** Phase 4 SS & RMDs
- **Weeks 11–12:** Phase 5 Healthcare & Guardrails
- **Later:** Phase 0.5 Asset Allocation (deferred)
- **Ongoing:** Phase 6 Reports & Polish

---

## 🏗️ Project Structure

```
investmentapp/
├── app/
│   ├── api/
│   │   ├── dashboard/route.ts      # Dashboard data (assets/liabilities separated)
│   │   ├── accounts/route.ts       # GET/POST accounts
│   │   ├── accounts/[id]/route.ts  # PUT/DELETE account
│   │   ├── accounts/[id]/balance/route.ts  # Update balance (creates snapshot)
│   │   ├── import-csv/route.ts     # CSV import endpoint
│   │   ├── snapshots/route.ts      # Snapshot management
│   │   └── planner/
│   │       └── config/route.ts     # GET/POST planner configuration
│   ├── planner/
│   │   └── page.tsx                # Planner input interface
│   ├── globals.css                 # Tailwind styles + Personal Capital theme
│   ├── layout.tsx                  # Root layout
│   └── page.tsx                    # Main dashboard (all pages in one file)
├── components/
│   └── AccountDialog.tsx           # Add/Edit account modal
├── lib/
│   ├── prisma.ts                   # Prisma client singleton
│   └── csvParser.ts                # Fidelity Full View CSV parser
├── prisma/
│   ├── schema.prisma               # Database schema (updated with planner tables)
│   └── seed.ts                     # Seed script (NOT USED - use CSV import)
├── data/
│   └── retire_plan.db              # SQLite database
├── archive/                        # Processed CSV files (auto-created)
├── accounts.txt                    # Institution login URLs
├── Net worth summary_*.csv         # Fidelity exports
├── package.json
├── README.md
├── HANDOVER.md                     # This file
└── scotts_retirement_planning_app_high_level_plan_iterative_roadmap.md
```

---

## 🛠️ Tech Stack

- **Next.js 14** - App Router, TypeScript
- **Prisma 5** - ORM with SQLite
- **Tailwind CSS** - Styling
- **Plotly.js** - Interactive charts
- **Lucide React** - Icons

---

## 🚀 Running the App

```bash
# Always run on port 3001
npm run dev

# If port issues, restart:
taskkill //F //PID <pid>
npm run dev
```

**Important:** Always use `//` for Windows `taskkill` commands (not `/`)

---

## 📊 Database Schema

**accounts table:**
- `id` - Primary key
- `accountName` - e.g., "Performance Checking"
- `institution` - e.g., "PNC"
- `accountType` - e.g., "Cash", "401k Pre-Tax", "Mortgage"
- `category` - "asset" or "liability"
- `loginUrl` - Institution login page
- `assetClass` - e.g., "US Stocks", "Bonds" (optional)
- `isActive` - Boolean (soft delete)
- `createdAt`, `updatedAt`

**snapshots table:**
- `id` - Primary key
- `accountId` - Foreign key to accounts
- `balance` - Dollar amount (always positive)
- `snapshotDate` - Date of balance
- `createdAt`

**planner_configs table:** (NEW)
- `id` - Primary key
- `isDefault` - Boolean (default config flag)
- `name` - Configuration name
- Personal info: `yourName`, `yourAge`, `yourRetirementAge`, `yourAnnualCompensation`, `yourAnnualIncreasePercent`
- Spouse info: `spouseName`, `spouseAge`, `spouseRetirementAge`, `spouseAnnualCompensation`, `spouseAnnualIncreasePercent`
- `lifeExpectancy` - Planning horizon
- Financial: `currentAnnualSpending`, `retirementAnnualSpending`, `inflationRate`, `preRetirementReturn`, `postRetirementReturn`
- `createdAt`, `updatedAt`

**children table:** (NEW)
- `id` - Primary key
- `plannerConfigId` - Foreign key to planner_configs
- `name`, `currentAge`, `collegeStartAge`, `collegeYears`, `annualCost`
- `createdAt`

**one_time_events table:** (NEW)
- `id` - Primary key
- `plannerConfigId` - Foreign key to planner_configs
- `name`, `year`, `amount`, `type` (income/expense)
- `createdAt`

**scenarios table:** (NEW - for future use)
- `id` - Primary key
- `plannerConfigId` - Foreign key to planner_configs
- `name`, `description`
- `createdAt`, `updatedAt`

---

## 🔄 CSV Import Process

**Format:** Fidelity Full View "Net worth summary" export

**Flow:**
1. User uploads CSV via Upload Snapshot page
2. `csvParser.ts` parses Fidelity format
3. Maps account types (WPS → 401k, 529plans → 529 Plan, etc.)
4. Cleans institution names (removes "via Direct Web Access")
5. Detects assets vs liabilities (negative balances = liabilities)
6. Creates/updates accounts in database
7. Creates snapshots for each account
8. Archives CSV to `archive/` folder with timestamp

**Account Type Mapping:**
- WPS → 401k Pre-Tax
- taxableinvestments → Taxable Brokerage or Traditional IRA (if name contains "IRA")
- 529plans → 529 Plan
- cash → Cash
- Mortgage → Mortgage
- Credit cards → Credit Card
- Loans → Personal Loan

---

## 🐛 Known Issues / Notes

1. **Account Name Differences:** CSV export has different names than manual entry
   - CSV: "( 3N 41866 ) Jttn Acct" vs Manual: "Joint Acct"
   - CSV: "Beneficiary: CALEB" vs Manual: "Caleb 529"
   - **Solution:** Always use CSV import as source of truth

2. **Duplicate Prevention:** Import matches on `accountName` + `institution`
   - If both match exactly → updates existing account
   - Otherwise → creates new account

3. **Zero Balance Accounts:** Parser skips accounts with $0 balance
   - e.g., DIVERSEYLEVER RET, UNICARE SAVINGS PLAN

4. **Login URLs:** Not in CSV, must be added manually or via `accounts.txt` mapping

5. **Port 3001:** Always use port 3001 (3000 is occupied)

---

## 📝 Key Files to Create/Edit for Next Phase

**Phase 1 - Planner Core (Projection Engine):**

1. Create `lib/planner.ts`
   - Core projection logic (year-by-year calculations)
   - Tax calculation utilities (federal, standard deduction, capital gains)
   - Compensation growth calculations
   - College expense calculations from children data
   - One-time events integration
   - Withdrawal strategies

2. Create `app/api/planner/projection/route.ts`
   - POST endpoint to run projection calculations
   - Accept planner config ID or full config object
   - Call `lib/planner.ts` functions
   - Return year-by-year projection results

3. Update `app/planner/page.tsx`
   - Wire up "Run Projection" button to call API
   - Display projection results
   - Add charts: Income vs Spending, Account Balances Over Time
   - Show key metrics (success age, final balance, total taxes)

---

## 🎨 Design Reference

**Style:** Personal Capital-inspired
- Blue theme (#2c5aa0, #1e3f7a)
- Card-based layout
- Donut charts with legends
- Area charts for trends
- Clean, professional aesthetic

**Reference Images:**
- `home screen sample.png`
- `retirement screen sample.png`
- `personal-capital-dashboard.jpg`

---

## 🆘 Common Commands

```bash
# Start server (always port 3001)
npm run dev

# Stop server
taskkill //F //PID <pid>

# Find process on port 3001
netstat -ano | findstr :3001

# Reset database (CAREFUL - deletes all data)
rm -rf data/retire_plan.db
npm run db:push

# Update Prisma schema
npm run db:push

# View database
npm run db:studio

# Install dependencies
npm install
```

---

## ✨ Feature Highlights

**Current Working Features:**
- ✅ Add accounts manually (assets & liabilities)
- ✅ Edit any account field
- ✅ Delete accounts (soft delete)
- ✅ Upload Fidelity CSV (auto-imports all accounts)
- ✅ View net worth with assets - liabilities calculation
- ✅ Clickable login links for each institution
- ✅ Historical snapshots (multiple balance updates over time)
- ✅ Charts update automatically after import/edit

**Keyboard Shortcuts:**
- F12 → Open browser dev tools (useful for debugging)

---

## 📞 Questions to Consider

1. **Asset Class Assignment:** Should we auto-assign asset classes during CSV import?
   - 401k → "US Stocks" or "Mixed"?
   - Cash accounts → "Cash"?
   - Bonds accounts → "Bonds"?

2. **Account Name Normalization:** Should we clean up names during import?
   - Remove account numbers like "( 3N 41866 )"?
   - Standardize "Beneficiary: CALEB" to "Caleb 529"?

3. **Historical Data:** How many snapshots to keep?
   - Keep all snapshots forever?
   - Aggregate old snapshots (monthly/quarterly)?

4. **CSV Import Frequency:** How often will CSVs be imported?
   - Daily?
   - Weekly?
   - Monthly?

---

## 🎯 Success Criteria

**Phase 0.1 is complete when:**
- ✅ User can manually add/edit/delete accounts
- ✅ User can upload Fidelity CSV and see all accounts imported
- ✅ Dashboard shows correct net worth (assets - liabilities)
- ✅ Login links work for all institutions
- ✅ CSVs are archived after processing

**Phase 1 will be complete when:**
- ✅ User can input retirement parameters (age, spending, inflation, returns)
- ✅ User can add children with college planning details
- ✅ User can add one-time events to timeline
- ✅ User can input compensation and expected increases
- ✅ All planner configuration is persisted to database
- ⏳ App generates year-by-year cash flow projections
- ⏳ Charts show projected income vs expenses and account balances
- ⏳ Basic tax calculations are integrated
- ⏳ Compensation growth is calculated annually
- ⏳ College expenses are calculated from children data

---

## 🔗 Reference Documents

- **Main Plan:** `scotts_retirement_planning_app_high_level_plan_iterative_roadmap.md`
- **README:** `README.md`
- **Login URLs:** `accounts.txt`
- **Latest CSV:** `Net worth summary_Sep-29-2025 at 7.46.09 PM.csv`

---

## 🎬 Quick Start (After Break)

1. **Start server:** `npm run dev`
2. **Open browser:** http://localhost:3001
3. **Check dashboard:** Net worth should be $3,012,686.68 (if CSV imported)
4. **View planner:** Click "Planner" in sidebar or go to http://localhost:3001/planner
5. **Planner status:** Input interface is complete, data is saved
6. **Next task:** Build projection engine in `lib/planner.ts`

**Current Planner Data:**
- All personal info, compensation, and assumptions are saved
- Children and college planning data is saved
- One-time events are saved
- Ready to build calculation engine to generate projections

---

*Last updated: September 30, 2025*
*Current session: Phase 1 in progress - Planner interface complete with full persistence. Next: Build projection engine.*

## 🆘 Recent Troubleshooting History

**Date:** September 30, 2025

A series of issues were encountered that required significant debugging. The root cause was a corrupted project state, likely due to files being deleted or not copied correctly.

**Issues Resolved:**

1.  **Missing `prisma/schema.prisma`:** The core database schema file was missing. It was reconstructed by inferring the data models from the API route code.
2.  **Corrupted Database:** The SQLite database file (`data/retire_plan.db`) was corrupted and empty, causing connection errors. It was deleted and recreated.
3.  **Incorrect Database Location:** The `prisma db push` command created the new database in the wrong directory (`prisma/data/`). The database file was manually moved to the correct `data/` directory at the project root.
4.  **Missing `isActive` Field:** The reconstructed schema was missing the `isActive` field in the `Account` model, which is used for soft deletes. This was causing the application to crash when creating or querying accounts. The field was added to the schema and the database was updated.
5.  **Hardcoded Database Path:** To resolve persistent "unable to open database" errors (SQLite error 14), the `DATABASE_URL` in the `.env` and `.env.local` files was changed from a relative path (`file:./data/retire_plan.db`) to a hardcoded absolute path.

**❗ IMPORTANT NOTE FOR NEW ENVIRONMENTS ❗**

The database path is now **hardcoded**. If you move this project to a new computer or a different directory, you **must** update the `DATABASE_URL` in both the `.env` and `.env.local` files to reflect the new absolute path to the `retire_plan.db` file.

**Example:**
## 🐞 Current Unresolved Issues

**Issue:** "Net Worth Over Time" graph is not displaying data.

**Status:** As of the end of the session on Sep 30, 2025, this issue is not resolved.

**Summary:**
- The graph does not render any bars, even when there is data in the database from a successful CSV import.
- The other graphs on the dashboard (pie charts) are working correctly, which confirms that account and balance data is being loaded.
- The problem is specific to the `history` data array that is supposed to feed the "Net Worth Over Time" graph.

**Investigation & Findings:**
1.  The `history` data is generated by a `prisma.$queryRaw` SQL query in the `/api/dashboard/route.ts` file.
2.  We have confirmed through debugging that this query is returning an **empty array** `[]`.
3.  We identified and fixed an issue where the `strftime` function in SQLite was not parsing the ISO 8601 date format from the database, causing the date to be `null`. We replaced it with `substr(s.snapshot_date, 1, 10)` to correctly extract the date.
4.  Despite this fix, the query still returns an empty array.

**Next Steps for Tomorrow:**
- The primary hypothesis is that there is still a subtle issue in the SQL query's logic, specifically with the `INNER JOIN` or the `GROUP BY` clause, that is causing it to return no rows.
- The next step is to further debug this query. A good approach would be to simplify the query step-by-step to find the exact point of failure:
    1.  Start with a simple `SELECT * FROM snapshots`.
    2.  Add the `INNER JOIN` and see if it still returns rows.
    3.  Add the `GROUP BY` clause and see if it still returns rows.
    4.  Add the `SUM` aggregation.
- This systematic approach should help isolate the part of the query that is causing the issue.