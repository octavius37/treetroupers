/**
 * How far back a tree log's date may go: trees planted, donated or earned in
 * the last 3 months count. Stated in the FAQ and on the forms.
 */
export const LOG_WINDOW_MONTHS = 3

/** The earliest date (YYYY-MM-DD) a log may have, counted from `now`. */
export function earliestLogDate(now = new Date()): string {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - LOG_WINDOW_MONTHS, now.getUTCDate()))
  return date.toISOString().slice(0, 10)
}

/** Today as YYYY-MM-DD, the latest date a log may have. */
export function todayDate(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}
