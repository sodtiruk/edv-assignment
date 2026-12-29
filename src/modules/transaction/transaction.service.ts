import type { Cradle } from "@fastify/awilix"
import { TransactionNotFound } from "./transaction.error.ts"
import { AccountNotFound } from "../account/account.error.ts"
import { CategoryNotFound } from "../category/category.error.ts"
import type { TransactionRepository } from "./transaction.repository.ts"
import type { AccountRepository } from "../account/account.repository.ts"
import type { CategoryRepository } from "../category/category.repository.ts"
import type { CensorWordRepository } from "../censor/censor.repository.ts"
import type { Transaction } from "./transaction.entity.ts"
import type { TransactionListResponse, TransactionResponse, CreateTransactionRequest, SummaryQuery, SummaryResponse } from "./transaction.schema.ts"
import ExcelJS from 'exceljs'

export class TransactionService {

  private readonly transactionRepository: TransactionRepository
  private readonly accountRepository: AccountRepository
  private readonly categoryRepository: CategoryRepository
  private readonly censorWordRepository: CensorWordRepository

  constructor({ transactionRepository, accountRepository, categoryRepository, censorWordRepository }: Cradle) {
    this.transactionRepository = transactionRepository
    this.accountRepository = accountRepository
    this.categoryRepository = categoryRepository
    this.censorWordRepository = censorWordRepository
  }

  async list(userId: string, page = 1, limit = 10): Promise<TransactionListResponse> {
    const [transactions, total] = await this.transactionRepository.findByUser(userId, page, limit)
    return {
      data: transactions.map(toResponse),
      total,
      page,
      limit
    }
  }

  async create(userId: string, createTransactionRequest: CreateTransactionRequest): Promise<TransactionResponse> {
    const { accountId, categoryId, amount, txnDate, note } = createTransactionRequest

    const account = await this.accountRepository.findByIdAndUser(accountId, userId)
    if (!account) throw new AccountNotFound()

    const category = await this.categoryRepository.findByIdAndUser(categoryId, userId)
    if (!category) throw new CategoryNotFound()

    const blockedWords = await this.censorWordRepository.findBlocked()
    const censoredNote = note ? censorText(note, blockedWords) : null

    const transaction = await this.transactionRepository.insert({
      userId,
      accountId,
      categoryId,
      amount: String(amount),
      txnDate,
      note: censoredNote
    })
    if (!transaction) throw new Error('Transaction not found after insert')
    return toResponse(transaction)
  }

  async delete(userId: string, id: string): Promise<void> {
    const transaction = await this.transactionRepository.findByIdAndUser(id, userId)
    if (!transaction) throw new TransactionNotFound()

    await this.transactionRepository.remove(id, userId)
  }

  async summary(
    userId: string,
    query: SummaryQuery
  ): Promise<SummaryResponse> {
    const { year, month } = query
    const categoryId = query.category_id && query.category_id.trim() !== '' ? query.category_id.trim() : null
    const accountId = query.account_id && query.account_id.trim() !== '' ? query.account_id.trim() : null

    const start = `${year}-${String(month).padStart(2, '0')}-01`
    const lastDay = new Date(year, month, 0).getDate()
    const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

    const transactions = await this.transactionRepository.findByUserAndPeriod(
      userId,
      start,
      end,
      categoryId ?? undefined,
      accountId ?? undefined
    )

    const [categories] = await this.categoryRepository.findByUser(userId, 1, 1000)
    const [accounts] = await this.accountRepository.findByUser(userId, 1, 1000)

    const categoryMap = new Map(categories.map((c) => [c.id, c]))
    const accountMap = new Map(accounts.map((a) => [a.id, a]))

    let income = 0
    let expense = 0
    const byCategoryMap = new Map<string, number>()
    const byAccountMap = new Map<string, { income: number; expense: number }>()

    for (const transaction of transactions) {
      const amount = Number(transaction.amount)
      const category = categoryMap.get(transaction.categoryId)
      const type = category?.type

      if (type === 'income') income += amount
      else if (type === 'expense') expense += amount

      byCategoryMap.set(
        transaction.categoryId,
        (byCategoryMap.get(transaction.categoryId) ?? 0) + amount
      )

      const accountAgg = byAccountMap.get(transaction.accountId) ?? { income: 0, expense: 0 }
      if (type === 'income') accountAgg.income += amount
      else if (type === 'expense') accountAgg.expense += amount
      byAccountMap.set(transaction.accountId, accountAgg)
    }

    const by_category = Array.from(byCategoryMap.entries())
      .map(([id, total]) => {
        const category = categoryMap.get(id)
        return {
          category_id: Number(id),
          name: category?.name ?? '',
          type: (category?.type ?? 'expense') as 'income' | 'expense',
          total: Number(total.toFixed(2))
        }
      })
      .sort((a, b) => b.total - a.total)

    const by_account = Array.from(byAccountMap.entries())
      .map(([id, value]) => {
        const account = accountMap.get(id)
        return {
          account_id: Number(id),
          name: account?.name ?? '',
          income: Number(value.income.toFixed(2)),
          expense: Number(value.expense.toFixed(2))
        }
      })
      .sort((a, b) => a.account_id - b.account_id)

    return {
      period: { start, end },
      filters: {
        category_id: categoryId ? Number(categoryId) : null,
        account_id: accountId ? Number(accountId) : null
      },
      totals: {
        income: Number(income.toFixed(2)),
        expense: Number(expense.toFixed(2)),
        net: Number((income - expense).toFixed(2))
      },
      by_category,
      by_account
    }
  }

  async exportSummaryCsv(
    userId: string,
    query: SummaryQuery
  ): Promise<{ filename: string; content: string }> {
    const result = await this.summary(userId, query)
    const filename = `summary-${result.period.start}-${result.period.end}.csv`
    return { filename, content: toCsv(result) }
  }

  async exportSummaryXlsx(
    userId: string,
    query: SummaryQuery
  ): Promise<{ filename: string; buffer: ExcelJS.Buffer }> {
    const result = await this.summary(userId, query)
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Summary')

    sheet.addRow(['Period Start', 'Period End'])
    sheet.addRow([result.period.start, result.period.end])
    sheet.addRow([])
    sheet.addRow(['Filters'])
    sheet.addRow(['Category ID', 'Account ID'])
    sheet.addRow([result.filters.category_id, result.filters.account_id])
    sheet.addRow([])
    sheet.addRow(['Totals'])
    sheet.addRow(['Income', 'Expense', 'Net'])
    sheet.addRow([result.totals.income, result.totals.expense, result.totals.net])
    sheet.addRow([])
    sheet.addRow(['By Category'])
    sheet.addRow(['Category ID', 'Name', 'Type', 'Total'])
    for (const item of result.by_category) {
      sheet.addRow([item.category_id, item.name, item.type, item.total])
    }
    sheet.addRow([])
    sheet.addRow(['By Account'])
    sheet.addRow(['Account ID', 'Name', 'Income', 'Expense'])
    for (const item of result.by_account) {
      sheet.addRow([item.account_id, item.name, item.income, item.expense])
    }

    const buffer = await workbook.xlsx.writeBuffer()
    const filename = `summary-${result.period.start}-${result.period.end}.xlsx`
    return { filename, buffer }
  }
}

function csvEscape(value: unknown): string {
  const text = String(value ?? '')
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function toCsv(summary: SummaryResponse): string {
  const lines: string[] = []
  lines.push('Period Start,Period End')
  lines.push(`${csvEscape(summary.period.start)},${csvEscape(summary.period.end)}`)
  lines.push('')
  lines.push('Filters')
  lines.push('Category ID,Account ID')
  lines.push(`${csvEscape(summary.filters.category_id)},${csvEscape(summary.filters.account_id)}`)
  lines.push('')
  lines.push('Totals')
  lines.push('Income,Expense,Net')
  lines.push(`${csvEscape(summary.totals.income)},${csvEscape(summary.totals.expense)},${csvEscape(summary.totals.net)}`)
  lines.push('')
  lines.push('By Category')
  lines.push('Category ID,Name,Type,Total')
  for (const item of summary.by_category) {
    lines.push(`${csvEscape(item.category_id)},${csvEscape(item.name)},${csvEscape(item.type)},${csvEscape(item.total)}`)
  }
  lines.push('')
  lines.push('By Account')
  lines.push('Account ID,Name,Income,Expense')
  for (const item of summary.by_account) {
    lines.push(`${csvEscape(item.account_id)},${csvEscape(item.name)},${csvEscape(item.income)},${csvEscape(item.expense)}`)
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n'
}

function toResponse(transaction: Transaction): TransactionResponse {
  return {
    id: String(transaction.id),
    accountId: String(transaction.accountId),
    categoryId: String(transaction.categoryId),
    amount: Number(transaction.amount),
    txnDate: toDateOnly(transaction.txnDate),
    note: transaction.note,
    createdAt: new Date(transaction.createdAt).toISOString(),
    updatedAt: new Date(transaction.updatedAt).toISOString()
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function censorText(text: string, blockedWords: string[]): string {
  let result = text
  for (const word of blockedWords) {
    if (word.trim() === '') continue
    const regex = new RegExp(escapeRegExp(word), 'gi')
    result = result.replace(regex, '*'.repeat(word.length))
  }
  return result
}

function toDateOnly(value: Date | string): string {
  if (typeof value === 'string') return value.slice(0, 10)
  return value.toISOString().slice(0, 10)
}
