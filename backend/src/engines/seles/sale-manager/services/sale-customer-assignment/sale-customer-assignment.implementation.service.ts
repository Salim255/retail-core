import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../../types/sale-customer-change-result.type.js';
import {
  buildCustomerChangeResult,
  buildProposedSaleWithCustomer,
} from '../../utils/sale-manager.utils.js';
import { SaleChangeInvariantsService } from '../sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleIdValidationService } from '../sale-id-validation/sale-id-validation.interface.service.js';
import { SaleCustomerAssignmentService } from './sale-customer-assignment.interface.service.js';

export class SaleCustomerAssignmentServiceImpl extends SaleCustomerAssignmentService {
  constructor(
    private readonly changeInvariants: SaleChangeInvariantsService,
    private readonly saleIdValidation: SaleIdValidationService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /** Customer id -> sale open -> sale anonymous -> transition -> sale id kept. */
  assignCustomer(
    state: SaleState,
    customerId: string,
  ): SaleCustomerChangeResult {
    this.changeInvariants.validateCustomerId(customerId);
    this.changeInvariants.validateSaleIsOpen(state);
    this.changeInvariants.validateSaleIsAnonymous(state);

    const next = this.saleStateTransition.transitionSaleState(
      state,
      buildProposedSaleWithCustomer(state, customerId),
    );
    this.saleIdValidation.validateSaleIdIsPermanent(state, next);
    return buildCustomerChangeResult(state, next);
  }
}
