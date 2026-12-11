import { describe, expect, it } from 'vitest'
import { parseAmountToMinorUnits, splitEqually, validateExpenseShares } from './money'

describe('expense share validation', () => {
  it('parses decimal amounts into exact minor units', () => {
    expect(parseAmountToMinorUnits('10.10')).toBe(1010)
    expect(parseAmountToMinorUnits('4')).toBe(400)
    expect(parseAmountToMinorUnits('1.239')).toBeNull()
  })

  it('splits the remainder across members without losing cents', () => {
    const shares = splitEqually(100, [12, 13, 14])
    expect(shares).toEqual({ 12: 34, 13: 33, 14: 33 })
    expect(Object.values(shares).reduce((sum, amount) => sum + amount, 0)).toBe(100)
  })

  it('requires unique, nonnegative shares that exactly match the total', () => {
    expect(
      validateExpenseShares(1000, [
        { userId: 1, amountMinorUnits: 450 },
        { userId: 2, amountMinorUnits: 550 },
      ]),
    ).toBeNull()
    expect(validateExpenseShares(1000, [{ userId: 1, amountMinorUnits: 999 }])).toContain('exactly')
    expect(
      validateExpenseShares(1000, [
        { userId: 1, amountMinorUnits: 500 },
        { userId: 1, amountMinorUnits: 500 },
      ]),
    ).toContain('once')
    expect(validateExpenseShares(1000, [{ userId: 1, amountMinorUnits: -1 }])).toContain('negative')
  })
})
