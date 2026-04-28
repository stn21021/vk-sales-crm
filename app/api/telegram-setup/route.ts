import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const secret = process.env.SYNC_SECRET
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!token) return NextResponse.json({ error: 'TELEGRAM_BOT_TOKEN not set' }, { status: 500 })
  if (!webhookSecret) return NextResponse.json({ error: 'TELEGRAM_WEBHOOK_SECRET not set' }, { status: 500 })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `https://${process.env.VERCEL_URL}`
  const webhookUrl = `${appUrl}/api/telegram-webhook`
  const allowedUpdates = ['message', 'business_message', 'edited_business_message', 'business_connection']

  const res = await fetch(
    `https://api.telegram.org/bot${token}/setWebhook`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: webhookUrl, secret_token: webhookSecret, allowed_updates: allowedUpdates }),
    }
  )
  const data = await res.json()
  return NextResponse.json(data)
}
