import { createServiceClient } from '@/lib/supabase/server'
import { getConversationsWithProfiles, getUsers } from '@/lib/vk-api'
import { getCurrentWeekStart } from '@/lib/utils'

export async function runSync(): Promise<{ added: number; updated: number; renamed: number; skipped: number }> {
  const groupId = process.env.VK_GROUP_ID
  if (!groupId) throw new Error('VK_GROUP_ID not set')

  const { conversations: rawConversations, profileMap } = await getConversationsWithProfiles(groupId)

  const weekStart = getCurrentWeekStart()
  // Only import conversations active since the start of the current Thu–Thu cycle
  const cutoffUnix = Math.floor(weekStart.getTime() / 1000)

  const seenPeerIds = new Set<number>()
  let skipped = 0
  const conversations = rawConversations.filter((c) => {
    if (seenPeerIds.has(c.conversation.peer.id)) return false
    if (c.last_message.date < cutoffUnix) { skipped++; return false }
    seenPeerIds.add(c.conversation.peer.id)
    return true
  })

  const supabase = createServiceClient()

  const allExisting: { id: string; vk_peer_id: number; vk_name: string }[] = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('leads')
      .select('id, vk_peer_id, vk_name')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    if (!data || data.length === 0) break
    allExisting.push(...data)
    if (data.length < PAGE) break
  }

  const existingPeerIds = new Set(allExisting.map((l) => l.vk_peer_id))
  const existingMap = new Map(allExisting.map((l) => [l.vk_peer_id, l]))

  let renamed = 0
  const toUpdate = conversations.filter((c) => existingPeerIds.has(c.conversation.peer.id))
  if (toUpdate.length > 0) {
    await Promise.all(
      toUpdate.map((c) => {
        const existing = existingMap.get(c.conversation.peer.id)!
        const isFromManager = c.last_message.from_id < 0
        const msgAt = new Date(c.last_message.date * 1000).toISOString()
        const patch: Record<string, unknown> = isFromManager
          ? { last_manager_msg_at: msgAt }
          : { last_client_msg_at: msgAt }

        if (existing.vk_name === 'Неизвестно') {
          const name = profileMap.get(c.conversation.peer.id)
          if (name) { patch.vk_name = name; renamed++ }
        }

        return supabase.from('leads').update(patch).eq('id', existing.id)
      })
    )
  }

  const newConversations = conversations.filter((c) => !existingPeerIds.has(c.conversation.peer.id))
  if (newConversations.length === 0) {
    return { added: 0, updated: toUpdate.length, renamed, skipped }
  }

  const newPeerIds = newConversations.map((c) => c.conversation.peer.id)
  const missingIds = newPeerIds.filter((id) => !profileMap.has(id))
  const extraMap = missingIds.length > 0 ? await getUsers(missingIds) : new Map<number, string>()

  const weekStartStr = weekStart.toISOString().split('T')[0]

  const newRows = newConversations.map((c) => {
    const peerId = c.conversation.peer.id
    const name = profileMap.get(peerId) ?? extraMap.get(peerId) ?? 'Неизвестно'
    const isFromManager = c.last_message.from_id < 0
    const msgAt = new Date(c.last_message.date * 1000).toISOString()
    return {
      vk_peer_id: peerId,
      vk_name: name,
      vk_link: `vk.com/id${peerId}`,
      first_seen_at: msgAt,
      week_start: weekStartStr,
      last_client_msg_at: isFromManager ? null : msgAt,
      last_manager_msg_at: isFromManager ? msgAt : null,
      is_bought: false,
    }
  })

  const { error } = await supabase.from('leads').insert(newRows)
  if (error) throw new Error(error.message)

  return { added: newRows.length, updated: toUpdate.length, renamed, skipped }
}
