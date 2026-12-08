export function localISO(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function parseDate(iso: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('Ngày phải có dạng YYYY-MM-DD.')
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d, 12)
  if (localISO(date) !== iso) throw new Error('Ngày không hợp lệ.')
  return date
}
export function weekIndex(iso: string): number { return (parseDate(iso).getDay() + 6) % 7 }
export function weekDates(iso: string): string[] {
  const date = parseDate(iso)
  date.setDate(date.getDate() - weekIndex(iso))
  return Array.from({ length: 7 }, (_, index) => {
    const next = new Date(date)
    next.setDate(date.getDate() + index)
    return localISO(next)
  })
}
