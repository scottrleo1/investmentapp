# Setup Tasks for New Machine

## Overview
Setting up the Investment/Retirement Planning App on a new Windows machine. The project was copied from another machine without node_modules. Need to install dependencies, configure database, and get the app running on http://localhost:3001.

## Current Status
- ✅ Project files copied successfully
- ✅ Configuration files present (.env, package.json, schema.prisma)
- ⚠️ Database path is hardcoded to old machine location: `D:/Dropbox/Dropbox/investmentapp/data/retire_plan.db`
- ❌ node_modules missing (need to run npm install)
- ❌ Database needs to be created/initialized
- ❌ Database URL needs to be updated for new machine path

## Setup Todo List

### 1. Environment Configuration
- [ ] Update DATABASE_URL in `.env` file to current machine path
- [ ] Update DATABASE_URL in `.env.local` file to current machine path
- [ ] Verify correct absolute path: `C:\code\investmentapp\data\retire_plan.db`

### 2. Install Dependencies
- [ ] Run `npm install` to restore node_modules folder
- [ ] Verify all dependencies install successfully (check for errors)

### 3. Database Setup
- [ ] Ensure `data/` directory exists
- [ ] Run `npm run db:push` to create SQLite database from Prisma schema
- [ ] Verify database file is created at correct location
- [ ] Check if existing database data needs to be imported

### 4. Test Application
- [ ] Run `npm run dev` to start development server on port 3001
- [ ] Verify server starts without errors
- [ ] Open browser to http://localhost:3001
- [ ] Test basic functionality (dashboard loads)

### 5. Data Import (if needed)
- [ ] Check if CSV file needs to be imported
- [ ] Import latest CSV: `Net worth summary_Sep-29-2025 at 7.46.09 PM.csv`
- [ ] Verify all 11 accounts load correctly
- [ ] Confirm net worth shows $3,012,686.68

## Expected Results After Setup
- ✅ Application runs on http://localhost:3001
- ✅ Dashboard displays with charts
- ✅ Database connected and operational
- ✅ All dependencies installed
- ✅ No console errors

## Tech Stack Reference
- Next.js 14 (App Router)
- TypeScript
- Prisma 5 (ORM with SQLite)
- Tailwind CSS
- React 18
- Node.js 18+

## Key Files
- `package.json` - Dependencies list
- `prisma/schema.prisma` - Database schema
- `.env` & `.env.local` - Environment configuration (DATABASE_URL)
- `data/retire_plan.db` - SQLite database (to be created)

## Notes
- App always runs on port 3001 (not 3000)
- Database path MUST be absolute (not relative) due to previous troubleshooting
- CSV import functionality is available via Upload Snapshot page
- Phase 1 (Planner) is partially complete - input interface works, projection engine needs building

## Review Section
*(To be filled after setup is complete)*

### Summary of Changes
- TBD

### Issues Encountered
- TBD

### Next Steps
- TBD