import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutProductRevalidationService } from './checkout-product-revalidation.interface.service.js';

export class CheckoutProductRevalidationServiceImpl extends CheckoutProductRevalidationService {
  constructor(private readonly invariants: CheckoutInvariantsService) {
    super();
  }

  revalidateProducts(sale: SaleState, products: readonly ProductState[]): void {
    this.invariants.validateProductCollection(products);
    for (const item of sale.items) {
      const product = this.invariants.validateProductIsProvided(
        products,
        item.productId,
      );
      this.invariants.validateProductIsSellable(product);
      this.invariants.validateProductCurrency(sale, product);
    }
  }
}
