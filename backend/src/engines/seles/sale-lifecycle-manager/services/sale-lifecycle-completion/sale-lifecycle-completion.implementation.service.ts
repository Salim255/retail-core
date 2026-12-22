import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CompleteSaleCommand } from '../../types/complete-sale-command.type.js';
import { SaleLifecycleTransitionService } from '../sale-lifecycle-transition/sale-lifecycle-transition.interface.service.js';
import { SaleLifecycleCompletionService } from './sale-lifecycle-completion.interface.service.js';

export class SaleLifecycleCompletionServiceImpl extends SaleLifecycleCompletionService {
  constructor(
    private readonly lifecycleTransition: SaleLifecycleTransitionService,
  ) {
    super();
  }

  /** Lifecycle rules -> transition. */
  completeSale(
    currentState: SaleState,
    command: CompleteSaleCommand,
  ): SaleState {
    return this.lifecycleTransition.performLifecycleTransition(
      currentState,
      command,
      'COMPLETED',
    );
  }
}
