const DAY = 24 * 60 * 60 * 1000
const time = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`)

const short = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})
const long = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

/** "Fri 20 Nov" */
export const formatDate = (iso: string) =>
  short.format(time(iso)).replace(",", "")
/** "Friday 20 November" */
export const formatLongDate = (iso: string) =>
  long.format(time(iso)).replace(",", "")
export const formatMoney = (amount: number) => rupees.format(amount)

/** Whole days from one date to another. Negative means it has passed. */
export const daysBetween = (from: string, to: string) =>
  Math.round((time(to) - time(from)) / DAY)

export const addDays = (iso: string, days: number) =>
  new Date(time(iso) + days * DAY).toISOString().slice(0, 10)

/** "2 days late", "Today, 15:00", "Tue 24 Nov" */
export function formatDue(due: string, today: string, at?: string) {
  const days = daysBetween(today, due)
  if (days < 0) return `${-days} ${days === -1 ? "day" : "days"} late`
  const day = days === 0 ? "Today" : formatDate(due)
  return at ? `${day}, ${at}` : day
}

/** "Today, 09:42", "Yesterday, 17:20", "Wed 18 Nov, 16:10" */
export function formatWhen(at: string, today: string) {
  const days = daysBetween(today, at)
  const day = days === 0 ? "Today" : days === -1 ? "Yesterday" : formatDate(at)
  return `${day}, ${at.slice(11, 16)}`
}

/** Minutes between two local times. */
export const minutesUntil = (at: string, now: string) =>
  Math.round((Date.parse(`${at}Z`) - Date.parse(`${now}Z`)) / 60000)

export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`
