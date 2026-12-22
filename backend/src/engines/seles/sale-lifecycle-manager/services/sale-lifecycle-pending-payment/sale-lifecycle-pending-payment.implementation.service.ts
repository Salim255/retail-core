import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { MarkSalePendingPaymentCommand } from '../../types/mark-sale-pending-payment-command.type.js';
import { SaleLifecycleInvariantsService } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.interface.service.js';
import { SaleLifecycleTransitionService } from '../sale-lifecycle-transition/sale-lifecycle-transition.interface.service.js';
import { SaleLifecyclePendingPaymentService } from './sale-lifecycle-pending-payment.interface.service.js';

export class SaleLifecyclePendingPaymentServiceImpl extends SaleLifecyclePendingPaymentService {
  constructor(
    private readonly invariants: SaleLifecycleInvariantsService,
    private readonly lifecycleTransition: SaleLifecycleTransitionService,
  ) {
    super();
  }

  /** Lifecycle rules -> has items -> transition. */
  markSalePendingPayment(
    currentState: SaleState,
    command: MarkSalePendingPaymentCommand,
  ): SaleState {
    this.lifecycleTransition.validateLifecycleTransition(
      currentState,
      command,
      'PENDING_PAYMENT',
    );
    this.invariants.validateSaleHasItems(currentState);
    return this.lifecycleTransition.performLifecycleTransition(
      currentState,
      command,
      'PENDING_PAYMENT',
    );
  }
}
