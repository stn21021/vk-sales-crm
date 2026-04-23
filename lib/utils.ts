import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { AutoStatus, Lead } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const STATUS_LABELS: Record<AutoStatus, string> = {
  new: 'Новый',
  active: 'Активный',
  ignore: 'Игнор',
  no_reply: 'Молчанка',
  bought: 'Куплено',
}

export function getCurrentWeekStart(): Date {
  const now = new Date()
  const day = now.getDay() // 0=Sun..6=Sat, Thu=4
  const offset = [3, 4, 5, 6, 0, 1, 2][day] // days back to Thursday
  const thu = new Date(now)
  thu.setDate(now.getDate() - offset)
  thu.setHours(0, 0, 0, 0)
  return thu
}

export function computeStatus(lead: Pick<Lead, 'last_client_msg_at' | 'last_manager_msg_at' | 'is_bought'>): AutoStatus {
  if (lead.is_bought) return 'bought'

  const client = lead.last_client_msg_at ? new Date(lead.last_client_msg_at) : null
  const manager = lead.last_manager_msg_at ? new Date(lead.last_manager_msg_at) : null
  const now = Date.now()
  const hClient = client ? (now - client.getTime()) / 3600000 : Infinity
  const hManager = manager ? (now - manager.getTime()) / 3600000 : Infinity

  if (!manager) return 'new'
  if (manager > (client ?? new Date(0)) && hManager > 48) return 'ignore'
  if (client && (!manager || client > manager) && hClient > 24) return 'no_reply'
  if (hClient < 48 || hManager < 48) return 'active'
  return 'active'
}

export function formatDate(date: string | Date | null): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDate(date: string | Date | null): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}
