import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST update balance (creates new snapshot)
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { balance, snapshotDate } = body

    const date = snapshotDate ? new Date(snapshotDate) : new Date()

    const snapshot = await prisma.snapshot.create({
      data: {
        accountId: parseInt(params.id),
        balance: parseFloat(balance),
        snapshotDate: date
      }
    })

    return NextResponse.json({ message: 'Balance updated', snapshot })
  } catch (error) {
    console.error('Update balance error:', error)
    return NextResponse.json({ error: 'Failed to update balance' }, { status: 500 })
  }
}