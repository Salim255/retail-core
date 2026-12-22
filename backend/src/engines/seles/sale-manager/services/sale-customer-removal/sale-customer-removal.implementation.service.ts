import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../../types/sale-customer-change-result.type.js';
import {
  buildCustomerChangeResult,
  buildProposedSaleWithCustomer,
} from '../../utils/sale-manager.utils.js';
import { SaleChangeInvariantsService } from '../sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleIdValidationService } from '../sale-id-validation/sale-id-validation.interface.service.js';
import { SaleCustomerRemovalService } from './sale-customer-removal.interface.service.js';

export class SaleCustomerRemovalServiceImpl extends SaleCustomerRemovalService {
  constructor(
    private readonly changeInvariants: SaleChangeInvariantsService,
    private readonly saleIdValidation: SaleIdValidationService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /** Sale open -> has a customer -> transition -> sale id kept. */
  removeCustomer(state: SaleState): SaleCustomerChangeResult {
    this.changeInvariants.validateSaleIsOpen(state);
    this.changeInvariants.validateSaleHasCustomer(state);

    const next = this.saleStateTransition.transitionSaleState(
      state,
      buildProposedSaleWithCustomer(state, null),
    );
    this.saleIdValidation.validateSaleIdIsPermanent(state, next);
    return buildCustomerChangeResult(state, next);
  }
}
