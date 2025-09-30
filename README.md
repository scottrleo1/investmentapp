# Retirement Planner

A local-first, private retirement planning web app inspired by Personal Capital. Built with **Next.js, TypeScript, Tailwind CSS, and Prisma**. Track your net worth, plan retirement scenarios, optimize Roth conversions, and run Monte Carlo simulations.

## 🚀 Quick Start

### 1. Install Node.js

Download and install Node.js 18+ from https://nodejs.org/

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Database

```bash
# Push Prisma schema to SQLite
npm run db:push

# Seed with initial data (Sept 29, 2025 snapshot)
npm run db:seed
```

### 4. Run the App

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

Open your browser and go to: **http://localhost:3000**

## 📊 Current Features (Phase 0 - MVP)

✅ **Dashboard**
- Net worth headline display
- Pie charts by account type and institution
- Net worth over time chart
- Accounts table with login links

✅ **Data Management**
- SQLite database for local storage
- Manual snapshot entry
- Account tracking across multiple institutions

## 🗺️ Roadmap

- **Phase 0.5**: Asset Allocation View
- **Phase 1**: Deterministic Planner Core
- **Phase 2**: Monte Carlo Simulation
- **Phase 3**: Roth Conversion Lab
- **Phase 4**: Social Security & RMDs
- **Phase 5**: Healthcare & Guardrails
- **Phase 6**: Reports & Scenario Comparison

## 📁 Project Structure

```
investmentapp/
├── app/
│   ├── api/                # Next.js API routes
│   │   ├── dashboard/      # Dashboard data endpoint
│   │   ├── snapshots/      # Snapshot CRUD
│   │   └── accounts/       # Accounts list
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main dashboard page
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed script
├── lib/
│   └── prisma.ts           # Prisma client singleton
├── data/
│   └── retire_plan.db      # SQLite database (auto-created)
├── package.json            # Dependencies
└── README.md               # This file
```

## 💾 Database Schema

**accounts**
- id, account_name, institution, account_type, login_url, asset_class

**snapshots**
- id, account_id, balance, snapshot_date, created_at

## 🎨 Design

The UI is inspired by Personal Capital's clean, professional dashboard with:
- Blue color scheme (#2c5aa0) via Tailwind CSS
- Card-based layout with shadcn/ui components
- Donut charts for breakdowns (Plotly.js)
- Area charts for trends
- Fully responsive design

## 🛠️ Tech Stack

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Prisma** ORM with SQLite
- **Plotly.js** for interactive charts
- **Lucide React** for icons

## 🔒 Privacy

All data is stored locally in SQLite. No data leaves your machine.