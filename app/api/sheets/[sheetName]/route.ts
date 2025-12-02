import { NextResponse } from 'next/server'
import { sheetService } from '@/src/services/sheetService'
import { validateApiAuth } from '@/src/utils/apiAuth'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const revalidate = 0

interface RouteParams {
  params: {
    sheetName: string
  }
}

export async function GET(_request: Request, { params }: RouteParams) {
  // Check authentication only if not using dummy data
  const authError = await validateApiAuth()
  if (authError) {
    return authError
  }

  const rawSheetName = params?.sheetName

  if (!rawSheetName) {
    return NextResponse.json(
      { error: 'Sheet name is required.' },
      { status: 400 },
    )
  }

  const decodedName = decodeURIComponent(rawSheetName).trim()

  if (!decodedName) {
    return NextResponse.json(
      { error: 'Sheet name cannot be empty.' },
      { status: 400 },
    )
  }

  try {
    const data = await sheetService.fetchSheetByName(decodedName)
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error
      ? error.message
      : `Unable to load the "${decodedName}" sheet. Please try again later.`

    console.error(`❌ /api/sheets/${decodedName} error:`, error)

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


