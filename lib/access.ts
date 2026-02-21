'use client'

import { createClient } from './supabase'
import { getVertical } from './verticals'

export async function getUnlockedIds(verticalKey: string): Promise<string[]> {
  const vertical = getVertical(verticalKey)
  if (!vertical) return []

  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return []

  const { data, error } = await supabase
    .from(vertical.accessTable)
    .select(vertical.accessIdField)
    .eq('user_id', session.user.id)

  if (error || !data) return []
  return data.map((row: Record<string, unknown>) => String(row[vertical.accessIdField]))
}

export async function unlockIds(verticalKey: string, ids: string[]): Promise<{ success: boolean; error?: string }> {
  const vertical = getVertical(verticalKey)
  if (!vertical) return { success: false, error: 'Unknown vertical' }

  const supabase = createClient()

  const { error } = await supabase.rpc(vertical.rpc, {
    [vertical.rpcParam]: ids
  })

  if (error) return { success: false, error: error.message }
  return { success: true }
}
