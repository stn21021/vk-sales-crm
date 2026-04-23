import { NextRequest, NextResponse } from 'next/server'
import { runSync } from '@/lib/sync'
import { runWeeklyReset } from '@/lib/weekly-reset'

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const secret = process.env.SYNC_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await runSync()
    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('VK sync error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token') ?? request.headers.get('authorization')?.replace('Bearer ', '')
  const secret = process.env.SYNC_SECRET

  if (!secret || token !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    if (new Date().getDay() === 4) {
      await runWeeklyReset()
    }

    const result = await runSync()
    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('VK sync error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
