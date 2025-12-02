import { NextResponse } from 'next/server'

// Configure route segment for Vercel deployment
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json(
    { status: 'ok' },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  )
}

