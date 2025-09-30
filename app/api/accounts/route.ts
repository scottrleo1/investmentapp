import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      where: { isActive: true },
      orderBy: [
        { institution: 'asc' },
        { accountName: 'asc' }
      ]
    })

    return NextResponse.json(accounts)
  } catch (error) {
    console.error('Accounts API error:', error)
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { accountName, institution, accountType, category, loginUrl, assetClass, initialBalance } = body

    // Create account
    const account = await prisma.account.create({
      data: {
        accountName,
        institution,
        accountType,
        category: category || 'asset',
        loginUrl: loginUrl || null,
        assetClass: assetClass || null,
        isActive: true
      }
    })

    // Create initial snapshot if balance provided
    if (initialBalance !== undefined && initialBalance !== null) {
      await prisma.snapshot.create({
        data: {
          accountId: account.id,
          balance: parseFloat(initialBalance),
          snapshotDate: new Date()
        }
      })
    }

    return NextResponse.json(account, { status: 201 })
  } catch (error) {
    console.error('Create account error:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}