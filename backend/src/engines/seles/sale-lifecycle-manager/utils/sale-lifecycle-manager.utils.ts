import { ProposedSaleState } from '../../sale-state/types/proposed-sale-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import {
  SALE_LIFECYCLE_TRANSITIONS,
  TERMINAL_SALE_STATUSES,
} from '../constants/sale-lifecycle-manager.constants.js';

/** True if the status is final (COMPLETED or CANCELLED). */
export function isTerminalSaleStatus(status: SaleStatus): boolean {
  return TERMINAL_SALE_STATUSES.includes(status);
}

/** True if the state machine has a ✓ from one status to the other. */
export function isLifecycleTransitionPermitted(
  from: SaleStatus,
  to: SaleStatus,
): boolean {
  return SALE_LIFECYCLE_TRANSITIONS[from].includes(to);
}

/** The current state with only the status changed; identity is dropped. */
export function buildProposedSaleWithStatus(
  state: SaleState,
  status: SaleStatus,
): ProposedSaleState {
  const {
    saleId: _saleId,
    locationId: _locationId,
    cashierId: _cashierId,
    ...fields
  } = state;
  return { ...fields, status };
}
