import { apiClient } from './client'
import type { ExpenseCategory, MemberBalance } from '../types/api'

export interface ExpenseInput {
  title: string
  description: string
  category: ExpenseCategory
  amount: number
  expenseDate: string
  splits: { userId: number; shareAmount: number }[]
}

export interface SettlementInput {
  payeeId: number
  amount: number
  note: string
}

export const financeApi = {
  createExpense: async (tripId: number, input: ExpenseInput) =>
    apiClient.post(`/api/trips/${tripId}/expenses`, input),
  balances: async (tripId: number) =>
    (await apiClient.get<MemberBalance[]>(`/api/trips/${tripId}/balances`)).data,
  createSettlement: async (tripId: number, input: SettlementInput) =>
    apiClient.post(`/api/trips/${tripId}/settlements/settlements`, input),
}
