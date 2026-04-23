import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getCurrentWeekStart } from '@/lib/utils'

interface TgUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
}

interface TgMessage {
  message_id: number
  from: TgUser
  chat: { id: number }
  date: number
  business_connection_id?: string
}

interface TgUpdate {
  update_id: number
  message?: TgMessage
  edited_message?: TgMessage
  business_message?: TgMessage
  edited_business_message?: TgMessage
}

export async function POST(request: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (secret && request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const businessUserId = Number(process.env.TELEGRAM_BUSINESS_USER_ID)
  if (!businessUserId) {
    return NextResponse.json({ error: 'TELEGRAM_BUSINESS_USER_ID not set' }, { status: 500 })
  }

  let update: TgUpdate
  try {
    update = await request.json()
  } catch {
    return NextResponse.json({ ok: true })
  }

  const msg = update.business_message ?? update.edited_business_message ?? update.message ?? update.edited_message
  if (!msg?.business_connection_id) return NextResponse.json({ ok: true })

  const isFromManager = msg.from.id === businessUserId
  // For manager messages, the customer is identified by chat.id (not from.id)
  // For customer messages, from.id === chat.id
  const customerChatId = isFromManager ? msg.chat.id : msg.from.id
  const msgAt = new Date(msg.date * 1000).toISOString()

  const supabase = createServiceClient()

  // Check if lead exists
  const { data: existing } = await supabase
    .from('leads')
    .select('id')
    .eq('tg_chat_id', customerChatId)
    .single()

  if (existing) {
    const patch = isFromManager
      ? { last_manager_msg_at: msgAt }
      : { last_client_msg_at: msgAt }
    await supabase.from('leads').update(patch).eq('id', existing.id)
  } else if (!isFromManager) {
    // Only create new lead when customer initiates
    const from = msg.from
    const name = [from.first_name, from.last_name].filter(Boolean).join(' ')
    const weekStartStr = getCurrentWeekStart().toISOString().split('T')[0]

    await supabase.from('leads').insert({
      source: 'telegram',
      tg_chat_id: customerChatId,
      tg_username: from.username ?? null,
      vk_name: name || 'Неизвестно',
      vk_link: from.username ? `t.me/${from.username}` : `tg://user?id=${customerChatId}`,
      first_seen_at: msgAt,
      week_start: weekStartStr,
      last_client_msg_at: msgAt,
      last_manager_msg_at: null,
      is_bought: false,
    })
  }

  return NextResponse.json({ ok: true })
}
