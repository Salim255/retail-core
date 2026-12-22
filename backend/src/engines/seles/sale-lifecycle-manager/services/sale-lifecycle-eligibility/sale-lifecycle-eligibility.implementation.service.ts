import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleInvariantsService } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.interface.service.js';
import { SaleLifecycleEligibilityService } from './sale-lifecycle-eligibility.interface.service.js';

export class SaleLifecycleEligibilityServiceImpl extends SaleLifecycleEligibilityService {
  constructor(private readonly invariants: SaleLifecycleInvariantsService) {
    super();
  }

  /** Sale state -> target status -> state machine. */
  canTransitionTo(currentState: SaleState, targetStatus: SaleStatus): boolean {
    this.invariants.validateSaleState(currentState);
    this.invariants.validateTargetStatus(targetStatus);
    return this.invariants.isTransitionPermitted(currentState, targetStatus);
  }
}
