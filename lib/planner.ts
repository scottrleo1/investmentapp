/**
 * Retirement Planner Projection Engine
 *
 * Generates year-by-year financial projections including:
 * - Income (compensation with annual increases)
 * - Expenses (current spending, retirement spending, college costs)
 * - Tax calculations (federal income tax, capital gains)
 * - Account balance projections
 * - One-time events integration
 */

export interface PlannerConfig {
  // Personal Information
  yourName: string;
  yourAge: number;
  yourRetirementAge: number;
  yourAnnualCompensation: number;
  yourAnnualIncreasePercent: number;
  spouseName?: string;
  spouseAge?: number;
  spouseRetirementAge?: number;
  spouseAnnualCompensation?: number;
  spouseAnnualIncreasePercent?: number;
  lifeExpectancy: number;

  // Financial Assumptions
  currentAnnualSpending: number;
  retirementAnnualSpending: number;
  inflationRate: number;
  preRetirementReturn: number;
  postRetirementReturn: number;

  // Children
  children?: Array<{
    name: string;
    currentAge: number;
    collegeStartAge: number;
    collegeYears: number;
    annualCost: number; // in today's dollars
  }>;

  // One-Time Events
  oneTimeEvents?: Array<{
    name: string;
    year: number;
    amount: number;
    type: 'income' | 'expense';
  }>;

  // Current Net Worth
  currentNetWorth?: number;
}

export interface YearProjection {
  year: number;
  age: number;
  spouseAge?: number;

  // Income
  yourCompensation: number;
  spouseCompensation: number;
  totalCompensation: number;
  oneTimeIncome: number;
  totalIncome: number;

  // Expenses
  livingExpenses: number;
  collegeExpenses: number;
  oneTimeExpenses: number;
  totalExpenses: number;

  // Taxes
  federalIncomeTax: number;
  capitalGainsTax: number;
  totalTaxes: number;

  // Cash Flow
  netCashFlow: number; // income - expenses - taxes

  // Account Balances
  startingBalance: number;
  investmentReturn: number;
  endingBalance: number;

  // Status
  isRetired: boolean;
  spouseIsRetired: boolean;
}

export interface ProjectionResult {
  projections: YearProjection[];
  summary: {
    finalBalance: number;
    totalIncome: number;
    totalExpenses: number;
    totalTaxes: number;
    totalCollegeCosts: number;
    successAge: number | null; // Age at which money runs out (null if successful)
    yearsInRetirement: number;
  };
}

// Tax brackets for 2025 (adjusted annually for inflation in real implementation)
const FEDERAL_TAX_BRACKETS_SINGLE = [
  { threshold: 0, rate: 0.10 },
  { threshold: 11600, rate: 0.12 },
  { threshold: 47150, rate: 0.22 },
  { threshold: 100525, rate: 0.24 },
  { threshold: 191950, rate: 0.32 },
  { threshold: 243725, rate: 0.35 },
  { threshold: 609350, rate: 0.37 },
];

const FEDERAL_TAX_BRACKETS_MARRIED = [
  { threshold: 0, rate: 0.10 },
  { threshold: 23200, rate: 0.12 },
  { threshold: 94300, rate: 0.22 },
  { threshold: 201050, rate: 0.24 },
  { threshold: 383900, rate: 0.32 },
  { threshold: 487450, rate: 0.35 },
  { threshold: 731200, rate: 0.37 },
];

const STANDARD_DEDUCTION_SINGLE = 14600;
const STANDARD_DEDUCTION_MARRIED = 29200;

const LONG_TERM_CAPITAL_GAINS_BRACKETS_MARRIED = [
  { threshold: 0, rate: 0.00 },
  { threshold: 96700, rate: 0.15 },
  { threshold: 600050, rate: 0.20 },
];

/**
 * Calculate federal income tax using progressive brackets
 */
function calculateFederalIncomeTax(
  income: number,
  isMarried: boolean
): number {
  const brackets = isMarried ? FEDERAL_TAX_BRACKETS_MARRIED : FEDERAL_TAX_BRACKETS_SINGLE;
  const standardDeduction = isMarried ? STANDARD_DEDUCTION_MARRIED : STANDARD_DEDUCTION_SINGLE;

  const taxableIncome = Math.max(0, income - standardDeduction);
  let tax = 0;

  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    const nextThreshold = i < brackets.length - 1 ? brackets[i + 1].threshold : Infinity;

    if (taxableIncome > bracket.threshold) {
      const taxableInBracket = Math.min(taxableIncome, nextThreshold) - bracket.threshold;
      tax += taxableInBracket * bracket.rate;
    }
  }

  return tax;
}

/**
 * Calculate long-term capital gains tax (simplified - assumes all withdrawals are LTCG in retirement)
 */
function calculateCapitalGainsTax(
  gains: number,
  isMarried: boolean
): number {
  const brackets = LONG_TERM_CAPITAL_GAINS_BRACKETS_MARRIED;
  let tax = 0;

  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    const nextThreshold = i < brackets.length - 1 ? brackets[i + 1].threshold : Infinity;

    if (gains > bracket.threshold) {
      const taxableInBracket = Math.min(gains, nextThreshold) - bracket.threshold;
      tax += taxableInBracket * bracket.rate;
    }
  }

  return tax;
}

/**
 * Calculate college expenses for a given year
 */
function calculateCollegeExpenses(
  config: PlannerConfig,
  year: number,
  currentYear: number
): number {
  if (!config.children || config.children.length === 0) return 0;

  let totalCollegeCosts = 0;
  const yearsFromNow = year - currentYear;

  for (const child of config.children) {
    const childAgeThisYear = child.currentAge + yearsFromNow;
    const collegeEndAge = child.collegeStartAge + child.collegeYears;

    // Check if child is in college this year
    if (childAgeThisYear >= child.collegeStartAge && childAgeThisYear < collegeEndAge) {
      // Inflate college cost from today's dollars to future year
      const inflationMultiplier = Math.pow(1 + config.inflationRate / 100, yearsFromNow);
      totalCollegeCosts += child.annualCost * inflationMultiplier;
    }
  }

  return totalCollegeCosts;
}

/**
 * Get one-time events for a given year
 */
function getOneTimeEvents(
  config: PlannerConfig,
  year: number
): { income: number; expense: number } {
  if (!config.oneTimeEvents || config.oneTimeEvents.length === 0) {
    return { income: 0, expense: 0 };
  }

  let income = 0;
  let expense = 0;

  for (const event of config.oneTimeEvents) {
    if (event.year === year) {
      if (event.type === 'income') {
        income += event.amount;
      } else {
        expense += event.amount;
      }
    }
  }

  return { income, expense };
}

/**
 * Main projection engine
 */
export function generateProjection(config: PlannerConfig): ProjectionResult {
  const currentYear = new Date().getFullYear();
  const startYear = currentYear;
  const endYear = currentYear + (config.lifeExpectancy - config.yourAge);

  const isMarried = !!config.spouseName && config.spouseName.trim().length > 0;
  const projections: YearProjection[] = [];

  // Initialize balance with current net worth (if provided)
  let currentBalance = config.currentNetWorth || 0;

  // Tracking variables for summary
  let totalIncome = 0;
  let totalExpenses = 0;
  let totalTaxes = 0;
  let totalCollegeCosts = 0;
  let successAge: number | null = null;

  for (let year = startYear; year <= endYear; year++) {
    const yearsFromNow = year - currentYear;
    const yourAge = config.yourAge + yearsFromNow;
    const spouseAge = isMarried && config.spouseAge ? config.spouseAge + yearsFromNow : undefined;

    // Determine retirement status
    const isRetired = yourAge >= config.yourRetirementAge;
    const spouseIsRetired = isMarried && spouseAge ? spouseAge >= (config.spouseRetirementAge || 65) : false;

    // Calculate compensation with annual increases
    let yourCompensation = 0;
    let spouseCompensation = 0;

    if (!isRetired && config.yourAnnualCompensation > 0) {
      yourCompensation = config.yourAnnualCompensation *
        Math.pow(1 + config.yourAnnualIncreasePercent / 100, yearsFromNow);
    }

    if (isMarried && !spouseIsRetired && config.spouseAnnualCompensation) {
      spouseCompensation = config.spouseAnnualCompensation *
        Math.pow(1 + (config.spouseAnnualIncreasePercent || 3) / 100, yearsFromNow);
    }

    const totalCompensation = yourCompensation + spouseCompensation;

    // One-time events
    const oneTimeEvents = getOneTimeEvents(config, year);
    const oneTimeIncome = oneTimeEvents.income;
    const oneTimeExpenses = oneTimeEvents.expense;

    const totalIncome = totalCompensation + oneTimeIncome;

    // Calculate living expenses (inflated)
    const inflationMultiplier = Math.pow(1 + config.inflationRate / 100, yearsFromNow);
    const baseSpending = isRetired ? config.retirementAnnualSpending : config.currentAnnualSpending;
    const livingExpenses = baseSpending * inflationMultiplier;

    // Calculate college expenses
    const collegeExpenses = calculateCollegeExpenses(config, year, currentYear);
    totalCollegeCosts += collegeExpenses;

    const totalExpensesBeforeTax = livingExpenses + collegeExpenses + oneTimeExpenses;

    // Tax calculation
    // Pre-retirement: tax on compensation (ordinary income)
    // Post-retirement: tax on withdrawals (simplified as capital gains)
    let federalIncomeTax = 0;
    let capitalGainsTax = 0;

    if (!isRetired) {
      // Working years - tax on compensation
      federalIncomeTax = calculateFederalIncomeTax(totalCompensation, isMarried);
    } else {
      // Retirement years - need to withdraw to cover expenses
      const withdrawalNeeded = Math.max(0, totalExpensesBeforeTax - totalIncome);
      if (withdrawalNeeded > 0) {
        // Simplified: treat withdrawals as capital gains
        capitalGainsTax = calculateCapitalGainsTax(withdrawalNeeded, isMarried);
      }
    }

    const totalTaxesPaid = federalIncomeTax + capitalGainsTax;

    // Net cash flow
    const netCashFlow = totalIncome - totalExpensesBeforeTax - totalTaxesPaid;

    // Investment returns
    const returnRate = isRetired ? config.postRetirementReturn : config.preRetirementReturn;
    const investmentReturn = currentBalance * (returnRate / 100);

    // Update balance
    const startingBalance = currentBalance;
    const endingBalance = startingBalance + netCashFlow + investmentReturn;

    // Check for failure
    if (endingBalance < 0 && successAge === null) {
      successAge = yourAge;
    }

    currentBalance = Math.max(0, endingBalance); // Can't go negative

    // Store projection
    projections.push({
      year,
      age: yourAge,
      spouseAge,
      yourCompensation,
      spouseCompensation,
      totalCompensation,
      oneTimeIncome,
      totalIncome,
      livingExpenses,
      collegeExpenses,
      oneTimeExpenses: oneTimeExpenses,
      totalExpenses: totalExpensesBeforeTax,
      federalIncomeTax,
      capitalGainsTax,
      totalTaxes: totalTaxesPaid,
      netCashFlow,
      startingBalance,
      investmentReturn,
      endingBalance: currentBalance,
      isRetired,
      spouseIsRetired,
    });

    // Update totals
    totalIncome += totalIncome;
    totalExpenses += totalExpensesBeforeTax;
    totalTaxes += totalTaxesPaid;
  }

  const yearsInRetirement = endYear - (currentYear + (config.yourRetirementAge - config.yourAge));

  return {
    projections,
    summary: {
      finalBalance: currentBalance,
      totalIncome,
      totalExpenses,
      totalTaxes,
      totalCollegeCosts,
      successAge,
      yearsInRetirement,
    },
  };
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format percentage for display
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}