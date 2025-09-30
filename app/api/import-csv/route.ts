import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseFidelityCSV } from '@/lib/csvParser'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Read file content
    const csvContent = await file.text()

    // Parse CSV
    const accounts = parseFidelityCSV(csvContent)

    if (accounts.length === 0) {
      return NextResponse.json({ error: 'No valid accounts found in CSV' }, { status: 400 })
    }

    // Get or use snapshot date from CSV
    const snapshotDate = accounts[0]?.snapshotDate || new Date()

    let created = 0
    let updated = 0

    // Process each account
    for (const accountData of accounts) {
      // Find existing account by name and institution
      let account = await prisma.account.findFirst({
        where: {
          accountName: accountData.accountName,
          institution: accountData.institution,
          isActive: true
        }
      })

      if (account) {
        // Update existing account
        await prisma.account.update({
          where: { id: account.id },
          data: {
            accountType: accountData.accountType,
            category: accountData.category
          }
        })
        updated++
      } else {
        // Create new account
        account = await prisma.account.create({
          data: {
            accountName: accountData.accountName,
            institution: accountData.institution,
            accountType: accountData.accountType,
            category: accountData.category,
            loginUrl: null,
            isActive: true
          }
        })
        created++
      }

      // Add snapshot for this account
      await prisma.snapshot.create({
        data: {
          accountId: account.id,
          balance: accountData.balance,
          snapshotDate: accountData.snapshotDate
        }
      })
    }

    // Archive the CSV file
    const archiveDir = path.join(process.cwd(), 'archive')
    if (!existsSync(archiveDir)) {
      await mkdir(archiveDir, { recursive: true })
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const archivePath = path.join(archiveDir, `${file.name.replace('.csv', '')}_imported_${timestamp}.csv`)
    const buffer = Buffer.from(csvContent, 'utf-8')
    await writeFile(archivePath, buffer)

    return NextResponse.json({
      message: 'CSV imported successfully',
      created,
      updated,
      total: accounts.length,
      snapshotDate,
      archived: archivePath
    })
  } catch (error) {
    console.error('CSV import error:', error)
    return NextResponse.json({
      error: 'Failed to import CSV',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}