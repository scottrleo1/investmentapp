// CSV Parser for Fidelity Full View format

type ParsedAccount = {
  accountName: string
  institution: string
  accountType: string
  category: 'asset' | 'liability'
  balance: number
  snapshotDate: Date
}

// Map Fidelity types to our account types
function mapAccountType(type: string, subType: string, accountName: string): string {
  // WPS = Workplace Savings (401k)
  if (type === 'WPS') return '401k Pre-Tax'

  // 529 Plans
  if (type === '529plans') return '529 Plan'

  // Taxable investments - need to distinguish IRA from brokerage
  if (type === 'taxableinvestments') {
    if (accountName.toLowerCase().includes('ira')) return 'Traditional IRA'
    if (accountName.toLowerCase().includes('roth')) return 'Roth IRA'
    if (accountName.toLowerCase().includes('retirement') || accountName.toLowerCase().includes('401k')) {
      return '401k Pre-Tax'
    }
    return 'Taxable Brokerage'
  }

  // Cash accounts
  if (type === 'cash') return 'Cash'

  // Mortgages
  if (type === 'Mortgage') return 'Mortgage'

  // Credit cards
  if (type === 'Credit cards') return 'Credit Card'

  // Other loans
  if (type === 'Loans') return 'Personal Loan'

  // Real estate
  if (type === 'Real estate') return 'Real Estate'

  // Default
  return 'Other Asset'
}

// Clean institution name
function cleanInstitution(institution: string): string {
  return institution
    .replace(/ - via Direct Web Access/gi, '')
    .replace(/ - via Direct Web API/gi, '')
    .replace(/ - Client (Aggregator Access)/gi, '')
    .replace(/ - Client Access/gi, '')
    .replace(/ - Personal Banking/gi, '')
    .trim()
}

// Simplify institution name
function simplifyInstitution(institution: string): string {
  const cleaned = cleanInstitution(institution)

  // Map to shorter names
  if (cleaned.includes('Janney Montgomery Scott')) return 'Janney'
  if (cleaned.includes('UBS Online Services')) return 'UBS'
  if (cleaned.includes('Fidelity Investments')) return 'Fidelity'
  if (cleaned.includes('Voya Financial')) return 'Voya'
  if (cleaned.includes('Upromise 529')) return 'Upromise'
  if (cleaned.includes('PNC Bank')) return 'PNC'

  return cleaned
}

// Parse balance - handle parentheses for negative numbers and dollar signs
function parseBalance(balanceStr: string): number {
  if (!balanceStr) return 0

  // Remove dollar signs, commas, and spaces
  let cleaned = balanceStr.replace(/[$,\s]/g, '')

  // Handle negative numbers in parentheses
  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    cleaned = '-' + cleaned.slice(1, -1)
  }

  return parseFloat(cleaned) || 0
}

function getSnapshotDateFromCSV(csvContent: string): Date {
    const lines = csvContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    for (const line of lines) {
        if (line.startsWith('Date downloaded')) {
            const dateStr = line.substring('Date downloaded'.length).trim();
            // dateStr is "09/29/2025 7:46 PM"
            // We only need the date part.
            const datePart = dateStr.split(' ')[0];
            return new Date(datePart);
        }
    }
    // Fallback
    return new Date();
}

export function parseFidelityCSV(csvContent: string): ParsedAccount[] {
  const snapshotDate = getSnapshotDateFromCSV(csvContent);
  // Handle different line endings and BOM
  const lines = csvContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const accounts: ParsedAccount[] = []

  let dataStarted = false

  console.log(`[CSV Parser] Total lines: ${lines.length}`)

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Skip empty lines
    if (!line.trim()) continue

    // Debug first 10 non-empty lines
    if (i < 10) {
      console.log(`[CSV Parser] Line ${i + 1}: "${line.substring(0, 60)}" `)
    }

    // Find the header row
    if (line.includes('Type,Sub type,Account name') || line.includes('Type') && line.includes('Account name')) {
      dataStarted = true
      console.log(`[CSV Parser] Found header at line ${i + 1}`)
      continue
    }

    // Skip until we find the data
    if (!dataStarted) continue

    // Stop at footer rows
    if (line.includes('Date downloaded') ||
        line.includes('Helpful definitions')) {
      console.log(`[CSV Parser] Stopped at line ${i + 1}: ${line.substring(0, 50)}`)
      break
    }

    // Skip summary/total rows (they come right after header)
    if (line.includes('Total Assets Value') ||
        line.includes('Total Liabilities Values') ||
        line.includes('Cash equivalents,') ||
        line.includes('Investments,') ||
        line.includes('Real estate,') ||
        line.includes('Other,') ||
        line.includes('Credit cards,') ||
        line.includes('Loans,')) {
      console.log(`[CSV Parser] Skipping summary row at line ${i + 1}`)
      continue
    }

    // Parse CSV line (simple split - handles quoted fields)
    const fields: string[] = []
    let currentField = ''
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]

      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        fields.push(currentField.trim())
        currentField = ''
      } else {
        currentField += char
      }
    }
    fields.push(currentField.trim())

    // Need at least 7 fields: Type, Sub type, Account name, Institution, Balance, As of, Hidden
    if (fields.length < 5) continue

    const [type, subType, accountName, institution, balance, asOf] = fields

    // Skip header row
    if (accountName === 'Account name' || type === 'Type') continue

    // Skip rows without account names or institutions
    if (!accountName || !institution) continue

    // Skip summary/category rows (these have account names but no institutions)
    if (accountName.trim() === '' || institution.trim() === '') continue

    // Skip if balance is empty
    if (!balance || balance.trim() === '') continue

    const parsedBalance = parseBalance(balance)

    // Skip zero balance accounts (like DIVERSEYLEVER RET, UNICARE)
    if (parsedBalance === 0) continue

    // Determine category based on balance sign
    const category: 'asset' | 'liability' = parsedBalance < 0 ? 'liability' : 'asset'

    const parsedAccount = {
      accountName: accountName.trim(),
      institution: simplifyInstitution(institution),
      accountType: mapAccountType(type, subType, accountName),
      category,
      balance: Math.abs(parsedBalance), // Store as positive value
      snapshotDate
    }

    console.log(`[CSV Parser] Parsed account:`, parsedAccount)
    accounts.push(parsedAccount)
  }

  console.log(`[CSV Parser] Total accounts parsed: ${accounts.length}`)
  return accounts
}
