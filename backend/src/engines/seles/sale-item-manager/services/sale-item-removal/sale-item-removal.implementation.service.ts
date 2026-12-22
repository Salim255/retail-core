import { SaleStateTransitionService } from '../../../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';
import {
  buildProposedSaleWithItems,
  buildSaleItemChangeResult,
  withoutSaleItem,
} from '../../utils/sale-item-manager.utils.js';
import { SaleItemInvariantsService } from '../sale-item-invariants/sale-item-invariants.interface.service.js';
import { SaleItemRemovalService } from './sale-item-removal.interface.service.js';

export class SaleItemRemovalServiceImpl extends SaleItemRemovalService {
  constructor(
    private readonly invariants: SaleItemInvariantsService,
    private readonly saleStateTransition: SaleStateTransitionService,
  ) {
    super();
  }

  /** Sale open -> line exists -> transition. */
  removeSaleItem(sale: SaleState, saleItemId: string): SaleItemChangeResult {
    this.invariants.validateSaleIsOpen(sale);
    this.invariants.validateSaleItemExists(sale, saleItemId);

    const next = this.saleStateTransition.transitionSaleState(
      sale,
      buildProposedSaleWithItems(sale, withoutSaleItem(sale.items, saleItemId)),
    );
    return buildSaleItemChangeResult(sale, next, saleItemId);
  }
}
