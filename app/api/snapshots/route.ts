import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { snapshots, snapshotDate } = body

    const date = snapshotDate ? new Date(snapshotDate) : new Date()

    for (const snapshot of snapshots) {
      // Find or create account
      let account = await prisma.account.findFirst({
        where: {
          accountName: snapshot.accountName,
          institution: snapshot.institution
        }
      })

      if (!account) {
        account = await prisma.account.create({
          data: {
            accountName: snapshot.accountName,
            institution: snapshot.institution,
            accountType: snapshot.accountType,
            loginUrl: snapshot.loginUrl || null,
            assetClass: snapshot.assetClass || null
          }
        })
      }

      // Create snapshot
      await prisma.snapshot.create({
        data: {
          accountId: account.id,
          balance: snapshot.balance,
          snapshotDate: date
        }
      })
    }

    return NextResponse.json({
      message: `Added ${snapshots.length} snapshots`,
      snapshotDate: date.toISOString()
    })
  } catch (error) {
    console.error('Snapshot API error:', error)
    return NextResponse.json({ error: 'Failed to add snapshots' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const snapshots = await prisma.snapshot.findMany({
      include: {
        account: true
      },
      orderBy: {
        snapshotDate: 'desc'
      }
    })

    return NextResponse.json(snapshots)
  } catch (error) {
    console.error('Snapshot API error:', error)
    return NextResponse.json({ error: 'Failed to fetch snapshots' }, { status: 500 })
  }
}