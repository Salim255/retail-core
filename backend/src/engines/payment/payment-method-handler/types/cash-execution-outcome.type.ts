/**
 * What the cashier confirms about the cash operation:
 * - COMPLETED: cash received and change returned, with the amounts.
 * - NOT_COLLECTED: no money retained.
 * - UNKNOWN: the operation is unresolved.
 */
export type CashExecutionOutcome = 'COMPLETED' | 'NOT_COLLECTED' | 'UNKNOWN';
