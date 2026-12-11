export const CURRENCY = 'USD'

export function parseAmountToMinorUnits(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return null
  const [whole, fraction = ''] = trimmed.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export function minorUnitsToAmount(value: number): number {
  return value / 100
}

export function splitEqually(totalMinorUnits: number, memberIds: number[]): Record<number, number> {
  if (memberIds.length === 0) return {}
  const base = Math.floor(totalMinorUnits / memberIds.length)
  const remainder = totalMinorUnits % memberIds.length
  return Object.fromEntries(memberIds.map((id, index) => [id, base + (index < remainder ? 1 : 0)]))
}

export function validateExpenseShares(
  totalMinorUnits: number,
  shares: { userId: number; amountMinorUnits: number }[],
): string | null {
  if (shares.length === 0) return 'Add at least one member share.'
  const ids = shares.map((share) => share.userId)
  if (new Set(ids).size !== ids.length) return 'A member can only be included once.'
  if (shares.some((share) => share.amountMinorUnits < 0)) return 'Shares cannot be negative.'
  const allocated = shares.reduce((sum, share) => sum + share.amountMinorUnits, 0)
  return allocated === totalMinorUnits ? null : 'Shares must add up exactly to the expense total.'
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: CURRENCY }).format(amount)
}
