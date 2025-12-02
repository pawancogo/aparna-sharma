import { NextResponse } from 'next/server'
import { sheetService } from '@/src/services/sheetService'
import { validateApiAuth } from '@/src/utils/apiAuth'
import { PortfolioData } from '@/src/types'
import { loadDummyData } from '@/src/data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const revalidate = 0

type HeaderResponse = Pick<PortfolioData, 'Meta' | 'About' | 'Contacts'>

export async function GET() {
  // Check authentication only if not using dummy data
  const authError = await validateApiAuth()
  if (authError) {
    return authError
  }

  try {
    const data = await sheetService.fetchHeaderData()
    const isDummyData = await sheetService.isUsingDummyData()
    return NextResponse.json(
      { ...data, _isDummyData: isDummyData } satisfies HeaderResponse & { _isDummyData: boolean },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    )
  } catch (error: unknown) {
    const message = error instanceof Error
      ? error.message
      : 'Unable to load header data. Please try again later.'

    console.error('❌ /api/sheets/header error:', error)
    console.warn('⚠️ Falling back to dummy data due to error')

    // Fall back to dummy data instead of returning error
    try {
      const dummyData = await loadDummyData()
      const headerData: HeaderResponse = {
        Meta: dummyData.Meta,
        About: dummyData.About,
        Contacts: dummyData.Contacts,
      }
      return NextResponse.json(
        { ...headerData, _isDummyData: true },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store, max-age=0',
          },
        },
      )
    } catch (dummyError) {
      // If even dummy data fails, return error
      return NextResponse.json(
        { error: message },
        {
          status: 500,
          headers: {
            'Cache-Control': 'no-store, max-age=0',
          },
        },
      )
    }
  }
}


