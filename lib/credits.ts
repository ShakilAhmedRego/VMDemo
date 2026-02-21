'use client'

import { createClient } from './supabase'

export async function getCreditBalance(): Promise<number> {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return 0

  const { data, error } = await supabase
    .from('credit_ledger')
    .select('delta')
    .eq('user_id', session.user.id)

  if (error || !data) return 0
  return data.reduce((sum, row) => sum + (row.delta ?? 0), 0)
}
