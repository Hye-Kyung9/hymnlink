const DATE_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
})

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const MONTH_FORMAT = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long' })

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('ko-KR', { weekday: 'short' })

/** 사용자의 현지 날짜를 YYYY-MM-DD로 반환한다. */
export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** 2027-01-03 → 2027년 1월 3일 일요일 */
export function formatDateKey(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`)
  return Number.isNaN(date.getTime()) ? dateKey : DATE_FORMAT.format(date)
}

/** ISO 시각 → 2027년 1월 3일 */
export function formatDate(isoDate: string) {
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? isoDate : SHORT_DATE_FORMAT.format(date)
}

/** ISO 시각 → 1월 3일 오전 9:05 */
export function formatDateTime(isoDate: string) {
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? isoDate : DATE_TIME_FORMAT.format(date)
}

/** 2026-12 → 2026년 12월 */
export function formatMonthKey(monthKey: string) {
  return MONTH_FORMAT.format(new Date(`${monthKey}-01T00:00:00`))
}

/** ISO 시각 → { day: 31, weekday: '목' } */
export function getDayParts(isoDate: string) {
  const date = new Date(isoDate)
  return { day: date.getDate(), weekday: WEEKDAY_FORMAT.format(date) }
}
