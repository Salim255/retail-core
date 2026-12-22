import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { CancelSaleCommand } from '../types/cancel-sale-command.type.js';
import { CompleteSaleCommand } from '../types/complete-sale-command.type.js';
import { MarkSalePendingPaymentCommand } from '../types/mark-sale-pending-payment-command.type.js';
import { ReopenSaleCommand } from '../types/reopen-sale-command.type.js';
import { SaleLifecycleCancellationService } from './sale-lifecycle-cancellation/sale-lifecycle-cancellation.interface.service.js';
import { SaleLifecycleCompletionService } from './sale-lifecycle-completion/sale-lifecycle-completion.interface.service.js';
import { SaleLifecycleEligibilityService } from './sale-lifecycle-eligibility/sale-lifecycle-eligibility.interface.service.js';
import { SaleLifecycleManagerService } from './sale-lifecycle-manager.interface.service.js';
import { SaleLifecyclePendingPaymentService } from './sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.interface.service.js';
import { SaleLifecycleReopeningService } from './sale-lifecycle-reopening/sale-lifecycle-reopening.interface.service.js';

export class SaleLifecycleManagerServiceImpl extends SaleLifecycleManagerService {
  constructor(
    private readonly pendingPayment: SaleLifecyclePendingPaymentService,
    private readonly reopening: SaleLifecycleReopeningService,
    private readonly completion: SaleLifecycleCompletionService,
    private readonly cancellation: SaleLifecycleCancellationService,
    private readonly eligibility: SaleLifecycleEligibilityService,
  ) {
    super();
  }

  markSalePendingPayment(
    currentState: SaleState,
    command: MarkSalePendingPaymentCommand,
  ): SaleState {
    return this.pendingPayment.markSalePendingPayment(currentState, command);
  }

  reopenSale(currentState: SaleState, command: ReopenSaleCommand): SaleState {
    return this.reopening.reopenSale(currentState, command);
  }

  completeSale(
    currentState: SaleState,
    command: CompleteSaleCommand,
  ): SaleState {
    return this.completion.completeSale(currentState, command);
  }

  cancelSale(currentState: SaleState, command: CancelSaleCommand): SaleState {
    return this.cancellation.cancelSale(currentState, command);
  }

  canTransitionTo(currentState: SaleState, targetStatus: SaleStatus): boolean {
    return this.eligibility.canTransitionTo(currentState, targetStatus);
  }
}
