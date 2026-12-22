/**
 * What the simulated card capability reports:
 * - APPROVED: the charge was collected (not merely authorized).
 * - DECLINED: definitively not charged.
 * - UNKNOWN: the outcome is unresolved (e.g. a communication failure).
 */
export type CardExecutionOutcome = 'APPROVED' | 'DECLINED' | 'UNKNOWN';
