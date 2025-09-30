import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET single account
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const account = await prisma.account.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        snapshots: {
          orderBy: { snapshotDate: 'desc' },
          take: 10
        }
      }
    })

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    return NextResponse.json(account)
  } catch (error) {
    console.error('Get account error:', error)
    return NextResponse.json({ error: 'Failed to fetch account' }, { status: 500 })
  }
}

// PUT update account
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { accountName, institution, accountType, category, loginUrl, assetClass } = body

    const account = await prisma.account.update({
      where: { id: parseInt(params.id) },
      data: {
        accountName,
        institution,
        accountType,
        category,
        loginUrl,
        assetClass
      }
    })

    return NextResponse.json(account)
  } catch (error) {
    console.error('Update account error:', error)
    return NextResponse.json({ error: 'Failed to update account' }, { status: 500 })
  }
}

// DELETE account (soft delete)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const account = await prisma.account.update({
      where: { id: parseInt(params.id) },
      data: { isActive: false }
    })

    return NextResponse.json({ message: 'Account deleted', account })
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }
}