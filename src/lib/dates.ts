import {
  eachDayOfInterval,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  subDays,
} from 'date-fns'

export function todayIsoDate() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatDisplayDate(isoDate: string) {
  return format(parseISO(isoDate), 'EEE, MMM d, yyyy')
}

export function formatShortDate(isoDate: string) {
  return format(parseISO(isoDate), 'MMM d')
}

export function monthGridDays(month: Date) {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end })
}

export function rangeStart(days: number | 'all', allStart?: string) {
  if (days === 'all') {
    return allStart ?? todayIsoDate()
  }
  return format(subDays(new Date(), days - 1), 'yyyy-MM-dd')
}

export function minutesToHoursLabel(minutes: number | null) {
  if (minutes == null) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}
