const VK_API_VERSION = '5.131'
const VK_API_BASE = 'https://api.vk.com/method'

interface VKConversation {
  conversation: {
    peer: { id: number; type: string }
    unread_count: number
  }
  last_message: { date: number; text: string; from_id: number }
}

interface VKUser {
  id: number
  first_name: string
  last_name: string
}

interface VKResponse<T> {
  response?: T
  error?: { error_code: number; error_msg: string }
}

async function vkCall<T>(method: string, params: Record<string, string | number>): Promise<T> {
  const token = process.env.VK_TOKEN
  if (!token) throw new Error('VK_TOKEN not set')

  const url = new URL(`${VK_API_BASE}/${method}`)
  Object.entries({ ...params, v: VK_API_VERSION, access_token: token }).forEach(([k, v]) =>
    url.searchParams.set(k, String(v))
  )

  const res = await fetch(url.toString(), { next: { revalidate: 0 } })
  const data: VKResponse<T> = await res.json()

  if (data.error) {
    throw new Error(`VK API error ${data.error.error_code}: ${data.error.error_msg}`)
  }
  if (!data.response) {
    throw new Error('VK API: empty response')
  }
  return data.response
}

export async function getConversationsWithProfiles(groupId: string): Promise<{
  conversations: VKConversation[]
  profileMap: Map<number, string>
}> {
  const allConversations: VKConversation[] = []
  const profileMap = new Map<number, string>()
  const batchSize = 200
  let offset = 0

  while (true) {
    const response = await vkCall<{ count: number; items: VKConversation[]; profiles: VKUser[] }>(
      'messages.getConversations',
      { group_id: groupId, count: batchSize, offset, extended: 1 }
    )

    const batch = response.items.filter((c) => c.conversation.peer.type === 'user')
    allConversations.push(...batch)
    ;(response.profiles ?? []).forEach((u) => {
      profileMap.set(u.id, `${u.first_name} ${u.last_name}`)
    })

    if (offset + batchSize >= response.count || response.items.length < batchSize) break
    offset += batchSize
  }

  return { conversations: allConversations, profileMap }
}

export async function getUsers(userIds: number[]): Promise<Map<number, string>> {
  if (userIds.length === 0) return new Map()
  const users = await vkCall<VKUser[]>('users.get', {
    user_ids: userIds.join(','),
  })
  const map = new Map<number, string>()
  users.forEach((u) => map.set(u.id, `${u.first_name} ${u.last_name}`))
  return map
}
