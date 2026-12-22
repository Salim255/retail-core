import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CancelSaleCommand } from '../../types/cancel-sale-command.type.js';
import { SaleLifecycleTransitionService } from '../sale-lifecycle-transition/sale-lifecycle-transition.interface.service.js';
import { SaleLifecycleCancellationService } from './sale-lifecycle-cancellation.interface.service.js';

export class SaleLifecycleCancellationServiceImpl extends SaleLifecycleCancellationService {
  constructor(
    private readonly lifecycleTransition: SaleLifecycleTransitionService,
  ) {
    super();
  }

  /** Lifecycle rules -> transition. */
  cancelSale(currentState: SaleState, command: CancelSaleCommand): SaleState {
    return this.lifecycleTransition.performLifecycleTransition(
      currentState,
      command,
      'CANCELLED',
    );
  }
}
