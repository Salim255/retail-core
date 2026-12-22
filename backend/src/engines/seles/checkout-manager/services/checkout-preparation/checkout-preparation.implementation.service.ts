import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleLifecycleManagerService } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.interface.service.js';
import { SalePricingCalculatorService } from '../../../sale-pricing-calculator/services/sale-pricing-calculator.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutPreparationResult } from '../../types/checkout-preparation-result.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import {
  buildCheckoutReservation,
  findAssignedReservationId,
  toMinorUnits,
} from '../../utils/checkout-manager.utils.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutProductRevalidationService } from '../checkout-product-revalidation/checkout-product-revalidation.interface.service.js';
import { CheckoutStateCreationService } from '../checkout-state-creation/checkout-state-creation.interface.service.js';
import { CheckoutStockAllocationService } from '../checkout-stock-allocation/checkout-stock-allocation.interface.service.js';
import { CheckoutPreparationService } from './checkout-preparation.interface.service.js';

export class CheckoutPreparationServiceImpl extends CheckoutPreparationService {
  constructor(
    private readonly invariants: CheckoutInvariantsService,
    private readonly productRevalidation: CheckoutProductRevalidationService,
    private readonly stockAllocation: CheckoutStockAllocationService,
    private readonly salePricing: SalePricingCalculatorService,
    private readonly saleLifecycle: SaleLifecycleManagerService,
    private readonly checkoutStateCreation: CheckoutStateCreationService,
  ) {
    super();
  }

  prepareCheckout(
    sale: SaleState,
    request: CheckoutPreparationRequest,
    products: readonly ProductState[],
    stocks: readonly StockState[],
    existingCheckouts: readonly CheckoutState[],
  ): CheckoutPreparationResult {
    // 1. request
    this.invariants.validatePreparationRequest(request);
    this.invariants.validateCheckoutId(request.checkoutId);
    this.invariants.validateReservationAssignmentList(request.reservations);
    for (const assignment of request.reservations) {
      this.invariants.validateReservationAssignment(assignment);
    }
    this.invariants.validateReservationIdsAreUnique(request.reservations);
    // 2. sale
    this.invariants.validateSaleIsOpen(sale);
    this.invariants.validateSaleHasItems(sale);
    this.invariants.validateEverySaleItemHasOneReservation(
      sale,
      request.reservations,
    );
    // 3. earlier checkout attempts
    this.invariants.validateCheckoutCollection(existingCheckouts);
    this.invariants.validateCheckoutIdIsUnique(
      existingCheckouts,
      request.checkoutId,
    );
    this.invariants.validateNoActiveCheckout(existingCheckouts, sale.saleId);
    this.invariants.validateReservationIdsAreNotInUse(
      existingCheckouts,
      request.reservations,
    );
    // 4. catalog
    this.productRevalidation.revalidateProducts(sale, products);
    // 5. inventory
    const allocation = this.stockAllocation.allocateStock(
      sale,
      request.reservations,
      stocks,
    );
    // 6. amount
    const requiredAmount = toMinorUnits(
      this.salePricing.calculateSaleTotal(sale),
    );
    // 7. lock
    const lockedSale = this.saleLifecycle.markSalePendingPayment(sale, {
      saleId: sale.saleId,
    });
    // 8. record
    const checkout = this.checkoutStateCreation.createCheckoutState({
      checkoutId: request.checkoutId,
      saleId: sale.saleId,
      locationId: sale.locationId,
      currency: sale.currency,
      requiredAmount,
      reservations: sale.items.map((item) =>
        buildCheckoutReservation(
          item,
          findAssignedReservationId(request.reservations, item.saleItemId),
          sale.locationId,
        ),
      ),
    });
    return Object.freeze({
      sale: lockedSale,
      checkout,
      stocks: allocation.stocks,
      reservations: allocation.reservations,
    });
  }
}
