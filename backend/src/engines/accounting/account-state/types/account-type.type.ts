/**
 * The five fundamental financial classifications:
 * - ASSET      resources controlled by the business (cash, bank, inventory)
 * - LIABILITY  obligations owed by the business (supplier payable, loans)
 * - EQUITY     the owner's residual interest (owner capital)
 * - REVENUE    income earned through business activities (sales)
 * - EXPENSE    costs incurred through business activities (rent, COGS)
 *
 * Assets = Liabilities + Equity; revenue and expenses reach equity through
 * the financial result.
 */
export type AccountType =
  'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
