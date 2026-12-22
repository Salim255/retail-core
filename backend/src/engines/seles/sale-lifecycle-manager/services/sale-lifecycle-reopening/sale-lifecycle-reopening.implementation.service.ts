import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { ReopenSaleCommand } from '../../types/reopen-sale-command.type.js';
import { SaleLifecycleTransitionService } from '../sale-lifecycle-transition/sale-lifecycle-transition.interface.service.js';
import { SaleLifecycleReopeningService } from './sale-lifecycle-reopening.interface.service.js';

export class SaleLifecycleReopeningServiceImpl extends SaleLifecycleReopeningService {
  constructor(
    private readonly lifecycleTransition: SaleLifecycleTransitionService,
  ) {
    super();
  }

  /** Lifecycle rules -> transition. */
  reopenSale(currentState: SaleState, command: ReopenSaleCommand): SaleState {
    return this.lifecycleTransition.performLifecycleTransition(
      currentState,
      command,
      'OPEN',
    );
  }
}
