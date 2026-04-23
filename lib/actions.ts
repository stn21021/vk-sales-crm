'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { runSync } from '@/lib/sync'
import { runSyncBought } from '@/lib/sync-bought'

export async function markBought(leadId: string, value: boolean): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: manager } = await supabase
    .from('managers')
    .select('role')
    .eq('id', user.id)
    .single()

  if (manager?.role !== 'rop') return { error: 'Forbidden: только РОП может помечать куплено' }

  const { error } = await supabase
    .from('leads')
    .update({ is_bought: value, updated_at: new Date().toISOString() })
    .eq('id', leadId)

  if (error) return { error: error.message }

  revalidatePath('/leads')
  revalidatePath('/dashboard')
  return {}
}

export async function triggerSync(): Promise<{ added?: number; updated?: number; renamed?: number; skipped?: number; newlyBought?: number; error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  try {
    const [vkResult, boughtResult] = await Promise.all([runSync(), runSyncBought()])
    revalidatePath('/dashboard')
    revalidatePath('/leads')
    return { ...vkResult, newlyBought: boughtResult.newlyMarked }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
