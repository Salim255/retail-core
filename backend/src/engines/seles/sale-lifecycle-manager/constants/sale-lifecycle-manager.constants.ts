import { ALLOWED_SALE_STATUS_TRANSITIONS } from '../../sale-state/constants/sale-state.constants.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SaleLifecycleErrorCode } from '../types/sale-lifecycle-error-code.enum.js';

/**
 * The sale lifecycle state machine: which status may follow which.
 * It is Sale State's own transition table, so the two can never disagree.
 *
 *   Current state     OPEN  PENDING_PAYMENT  COMPLETED  CANCELLED
 *   OPEN               ✗          ✓              ✗          ✓
 *   PENDING_PAYMENT    ✓          ✗              ✓          ✓
 *   COMPLETED          ✗          ✗              ✗          ✗
 *   CANCELLED          ✗          ✗              ✗          ✗
 *
 *   OPEN --markSalePendingPayment--> PENDING_PAYMENT --completeSale--> COMPLETED
 *     ^------------reopenSale--------------/
 *   OPEN | PENDING_PAYMENT --cancelSale--> CANCELLED
 *
 * A ✓ means the transition is structurally eligible; the operation may
 * still require more (e.g. checkout needs at least one item). Repeating
 * the current status is rejected (strict policy): the diagonal is ✗.
 */
export const SALE_LIFECYCLE_TRANSITIONS: Readonly<
  Record<SaleStatus, readonly SaleStatus[]>
> = ALLOWED_SALE_STATUS_TRANSITIONS;

/** Final statuses: the sale is a permanent record and never changes again. */
export const TERMINAL_SALE_STATUSES: readonly SaleStatus[] = Object.freeze([
  'COMPLETED',
  'CANCELLED',
]);

export const SALE_LIFECYCLE_ERROR_MESSAGES: Readonly<
  Record<SaleLifecycleErrorCode, string>
> = Object.freeze({
  [SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND]:
    'Lifecycle command must be an object',
  [SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID]:
    'Lifecycle command sale id must be a non-blank string',
  [SaleLifecycleErrorCode.INVALID_TARGET_STATUS]:
    'Target status must be OPEN, PENDING_PAYMENT, COMPLETED or CANCELLED',
  [SaleLifecycleErrorCode.SALE_ID_MISMATCH]:
    'The command is meant for a different sale',
  [SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS]:
    'The sale is completed or cancelled and can no longer change',
  [SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS]:
    'The sale is already in the requested status',
  [SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED]:
    'The sale lifecycle does not allow this status change',
  [SaleLifecycleErrorCode.SALE_ITEMS_REQUIRED]:
    'A sale needs at least one item before checkout',
});
