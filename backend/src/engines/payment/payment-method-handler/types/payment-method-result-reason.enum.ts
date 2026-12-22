/** Reasons the handler itself gives for a FAILED or UNCERTAIN result. */
export enum PaymentMethodResultReason {
  /** Cash definitively not collected: nothing retained. */
  CASH_NOT_COLLECTED = 'CASH_NOT_COLLECTED',
  /** The cash operation is unresolved. */
  CASH_OUTCOME_UNKNOWN = 'CASH_OUTCOME_UNKNOWN',
  /** The cash received differs from the tender. */
  CASH_RECEIPT_MISMATCH = 'CASH_RECEIPT_MISMATCH',
  /** The change returned differs from the required change. */
  CASH_CHANGE_MISMATCH = 'CASH_CHANGE_MISMATCH',
  /** An approved card charge for another amount: money may be collected. */
  CARD_CHARGE_AMOUNT_MISMATCH = 'CARD_CHARGE_AMOUNT_MISMATCH',
  /** An approved card charge in another currency. */
  CARD_CHARGE_CURRENCY_MISMATCH = 'CARD_CHARGE_CURRENCY_MISMATCH',
}
