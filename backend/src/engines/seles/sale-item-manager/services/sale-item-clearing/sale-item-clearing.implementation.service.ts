import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemsClearResult } from '../../types/sale-items-clear-result.type.js';
import {
  buildProposedSaleWithItems,
  buildSaleItemsClearResult,
} from '../../utils/sale-item-manager.utils.js';
import { SaleItemInvariantsService } from '../sale-item-invariants/sale-item-invariants.interface.service.js';
import { SaleItemClearingService } from './sale-item-clearing.interface.service.js';

export class SaleItemClearingServiceImpl extends SaleItemClearingService {
  constructor(
    private readonly invariants: SaleItemInvariantsService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /** Sale open -> has lines -> transition. */
  clearSaleItems(sale: SaleState): SaleItemsClearResult {
    this.invariants.validateSaleIsOpen(sale);
    this.invariants.validateSaleHasItems(sale);

    const next = this.saleStateTransition.transitionSaleState(
      sale,
      buildProposedSaleWithItems(sale, []),
    );
    return buildSaleItemsClearResult(sale, next);
  }
}
