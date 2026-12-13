import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { Outlet } from 'react-router-dom'
import type {
  CustomScale,
  DailyEntry,
  SymptomObservation,
  TimelineEvent,
} from '../db/types'
import { fetchAllJournalData } from '../lib/daybookApi'
import { useAuth } from './AuthProvider'

type DaybookContextValue = {
  dailyEntries: DailyEntry[]
  symptoms: SymptomObservation[]
  timelineEvents: TimelineEvent[]
  customScales: CustomScale[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const DaybookContext = createContext<DaybookContextValue | null>(null)

export function DaybookProvider() {
  const { user } = useAuth()
  const [dailyEntries, setDailyEntries] = useState<DailyEntry[]>([])
  const [symptoms, setSymptoms] = useState<SymptomObservation[]>([])
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([])
  const [customScales, setCustomScales] = useState<CustomScale[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!user) {
      setDailyEntries([])
      setSymptoms([])
      setTimelineEvents([])
      setCustomScales([])
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await fetchAllJournalData()
      setDailyEntries(data.dailyEntries)
      setSymptoms(data.symptoms)
      setTimelineEvents(data.timelineEvents)
      setCustomScales(data.customScales)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load journal data.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo(
    () => ({
      dailyEntries,
      symptoms,
      timelineEvents,
      customScales,
      loading,
      error,
      refresh,
    }),
    [
      dailyEntries,
      symptoms,
      timelineEvents,
      customScales,
      loading,
      error,
      refresh,
    ],
  )

  return (
    <DaybookContext.Provider value={value}>
      <Outlet />
    </DaybookContext.Provider>
  )
}

export function useDaybook() {
  const ctx = useContext(DaybookContext)
  if (!ctx) throw new Error('useDaybook must be used within DaybookProvider')
  return ctx
}