import { SaleItemTotal, SaleState } from '../../types/sale-state.types.js';
import {
  calculateItemTotalInMinorUnits,
  fromMinorUnits,
} from '../../utils/sale-state.utils.js';
import { SaleStateInvariantsService } from '../sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateTotalsService } from './sale-state-totals.interface.service.js';

export class SaleStateTotalsServiceImpl extends SaleStateTotalsService {
  constructor(private readonly invariants: SaleStateInvariantsService) {
    super();
  }

  calculateSaleItemTotals(state: SaleState): readonly SaleItemTotal[] {
    this.invariants.validateSaleState(state);
    return Object.freeze(
      state.items.map((item) =>
        Object.freeze({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          itemTotal: fromMinorUnits(calculateItemTotalInMinorUnits(item)),
        }),
      ),
    );
  }

  calculateSaleTotal(state: SaleState): number {
    this.invariants.validateSaleState(state);
    return fromMinorUnits(
      state.items.reduce(
        (total, item) => total + calculateItemTotalInMinorUnits(item),
        0,
      ),
    );
  }

  countSaleUnits(state: SaleState): number {
    this.invariants.validateSaleState(state);
    return state.items.reduce((units, item) => units + item.quantity, 0);
  }
}
