import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get all accounts with their latest snapshot
    const accounts = await prisma.account.findMany({
      include: {
        snapshots: {
          orderBy: { snapshotDate: 'desc' },
          take: 1
        }
      }
    })

    // Transform data for frontend
    const accountsWithBalance = accounts.map(account => ({
      id: account.id,
      accountName: account.accountName,
      institution: account.institution,
      accountType: account.accountType,
      category: account.category,
      loginUrl: account.loginUrl,
      assetClass: account.assetClass,
      balance: account.snapshots[0]?.balance || 0,
      snapshotDate: account.snapshots[0]?.snapshotDate || null
    }))

    // Separate assets and liabilities
    const assets = accountsWithBalance.filter(acc => acc.category === 'asset')
    const liabilities = accountsWithBalance.filter(acc => acc.category === 'liability')

    // Calculate totals
    const totalAssets = assets.reduce((sum, acc) => sum + acc.balance, 0)
    const totalLiabilities = liabilities.reduce((sum, acc) => sum + acc.balance, 0)
    const totalNetWorth = totalAssets - totalLiabilities

    // Group by account type
    const byType: Record<string, number> = {}
    accountsWithBalance.forEach(acc => {
      byType[acc.accountType] = (byType[acc.accountType] || 0) + acc.balance
    })

    // Group by institution
    const byInstitution: Record<string, number> = {}
    accountsWithBalance.forEach(acc => {
      byInstitution[acc.institution] = (byInstitution[acc.institution] || 0) + acc.balance
    })

    // Group by category
    const byCategory = {
      assets: totalAssets,
      liabilities: totalLiabilities
    }

    // Get net worth history (assets - liabilities)
    const history = await prisma.$queryRaw<Array<{ snapshot_date: string; total_net_worth: number }>>`
      SELECT
        substr(s.snapshot_date, 1, 10) as snapshot_date,
        CAST(SUM(
          CASE
            WHEN a.category = 'asset' THEN s.balance
            WHEN a.category = 'liability' THEN -s.balance
            ELSE s.balance
          END
        ) AS REAL) as total_net_worth
      FROM snapshots s
      INNER JOIN accounts a ON s.account_id = a.id
      GROUP BY substr(s.snapshot_date, 1, 10)
      ORDER BY snapshot_date
    `

    return NextResponse.json({
      totalNetWorth,
      totalAssets,
      totalLiabilities,
      accounts: accountsWithBalance,
      byType,
      byInstitution,
      byCategory,
      history: history.map(h => ({
        snapshotDate: h.snapshot_date,
        totalNetWorth: h.total_net_worth
      }))
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
