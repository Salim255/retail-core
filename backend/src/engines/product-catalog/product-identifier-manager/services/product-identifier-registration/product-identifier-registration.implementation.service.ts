import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierInvariantsService } from '../product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierRegistrationService } from './product-identifier-registration.interface.service.js';

export class ProductIdentifierRegistrationServiceImpl extends ProductIdentifierRegistrationService {
  constructor(
    private readonly invariants: ProductIdentifierInvariantsService,
    private readonly productState: ProductStateService,
  ) {
    super();
  }

  /** Collection -> valid state -> product id -> SKU -> barcode. */
  validateNewProductIdentifiers(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    this.invariants.validateProductCollection(products);
    this.productState.validateProductState(state);
    this.invariants.validateProductIdIsUnique(state, products);
    this.invariants.validateSkuIsUnique(state, products);
    this.invariants.validateBarcodeIsUnique(state, products);
  }
}
