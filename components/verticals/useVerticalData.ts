'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { getUnlockedIds, unlockIds } from '@/lib/access'
import { getCreditBalance } from '@/lib/credits'
import { getVertical } from '@/lib/verticals'

export function useVerticalData(verticalKey: string) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [unlocking, setUnlocking] = useState(false)
  const [credits, setCredits] = useState<number>(0)
  const [drawerRow, setDrawerRow] = useState<Record<string, unknown> | null>(null)

  const vertical = getVertical(verticalKey)

  const load = useCallback(async () => {
    if (!vertical) return
    setLoading(true)
    const supabase = createClient()

    const { data } = await supabase
      .from(vertical.table)
      .select('*')
      .limit(50)

    setRows(data ?? [])

    const ids = await getUnlockedIds(verticalKey)
    setUnlockedIds(new Set(ids))

    const bal = await getCreditBalance()
    setCredits(bal)

    setLoading(false)
  }, [verticalKey, vertical])

  useEffect(() => {
    load()
  }, [load])

  function toggleSelected(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const newSelections = Array.from(selected).filter(id => !unlockedIds.has(id))

  async function handleUnlock() {
    if (newSelections.length === 0) return
    setUnlocking(true)
    const result = await unlockIds(verticalKey, newSelections)
    if (result.success) {
      const ids = await getUnlockedIds(verticalKey)
      setUnlockedIds(new Set(ids))
      const bal = await getCreditBalance()
      setCredits(bal)
      setSelected(new Set())
    }
    setUnlocking(false)
  }

  function isUnlocked(id: string) {
    return unlockedIds.has(id)
  }

  return {
    rows,
    loading,
    selected,
    toggleSelected,
    unlockedIds,
    isUnlocked,
    newSelections,
    handleUnlock,
    unlocking,
    credits,
    drawerRow,
    setDrawerRow,
    vertical,
  }
}
