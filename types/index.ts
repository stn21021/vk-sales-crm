export type AutoStatus = 'new' | 'active' | 'ignore' | 'no_reply' | 'bought'
export type ManagerRole = 'manager' | 'rop'

export interface Manager {
  id: string
  name: string
  role: ManagerRole
  created_at: string
}

export interface Lead {
  id: string
  vk_peer_id: number
  vk_name: string
  vk_link: string
  week_start: string
  first_seen_at: string
  last_client_msg_at: string | null
  last_manager_msg_at: string | null
  is_bought: boolean
  source: 'vk' | 'telegram'
  tg_chat_id: number | null
  tg_username: string | null
  created_at: string
  updated_at: string
}

export interface WeeklyReport {
  id: string
  week_start: string
  week_end: string
  total_new_leads: number
  conversion_pct: number
  conversion_engaged_pct: number
  status_breakdown: StatusBreakdown
  source_breakdown: SourceBreakdown | null
  manager_breakdown: ManagerBreakdown[]
  created_at: string
}

export interface StatusBreakdown {
  new: number
  active: number
  ignore: number
  no_reply: number
  bought: number
}

export interface SourceStats {
  total: number
  new: number
  active: number
  ignore: number
  no_reply: number
  bought: number
}

export interface SourceBreakdown {
  vk: SourceStats
  telegram: SourceStats
}

export interface ManagerBreakdown {
  manager_id: string
  manager_name: string
  new_leads: number
  in_work: number
  bought: number
  conversion_pct: number
  overdue: number
}

export interface DashboardStats {
  total: number
  newCount: number
  activeCount: number
  ignoreCount: number
  noReplyCount: number
  boughtCount: number
  funnelData: { name: string; value: number }[]
  recentLeads: Lead[]
}
