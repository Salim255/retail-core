import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleCommand } from '../../types/sale-lifecycle-command.type.js';
import { buildProposedSaleWithStatus } from '../../utils/sale-lifecycle-manager.utils.js';
import { SaleLifecycleInvariantsService } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.interface.service.js';
import { SaleLifecycleTransitionService } from './sale-lifecycle-transition.interface.service.js';

export class SaleLifecycleTransitionServiceImpl extends SaleLifecycleTransitionService {
  constructor(
    private readonly invariants: SaleLifecycleInvariantsService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  validateLifecycleTransition(
    state: SaleState,
    command: SaleLifecycleCommand,
    targetStatus: SaleStatus,
  ): void {
    this.invariants.validateLifecycleCommand(command);
    this.invariants.validateCommandSaleId(command);
    this.invariants.validateSaleState(state);
    this.invariants.validateCommandTargetsSale(state, command);
    this.invariants.validateSaleIsNotTerminal(state);
    this.invariants.validateSaleIsNotAlreadyIn(state, targetStatus);
    this.invariants.validateTransitionIsPermitted(state, targetStatus);
  }

  performLifecycleTransition(
    state: SaleState,
    command: SaleLifecycleCommand,
    targetStatus: SaleStatus,
  ): SaleState {
    this.validateLifecycleTransition(state, command, targetStatus);
    return this.saleStateTransition.transitionSaleState(
      state,
      buildProposedSaleWithStatus(state, targetStatus),
    );
  }
}
