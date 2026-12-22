import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierChange } from '../../types/product-identifier-manager.types.js';
import { buildProductIdentifierChange } from '../../utils/product-identifier-manager.utils.js';
import { ProductIdentifierInvariantsService } from '../product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierSkuChangeService } from './product-identifier-sku-change.interface.service.js';

export class ProductIdentifierSkuChangeServiceImpl extends ProductIdentifierSkuChangeService {
  constructor(
    private readonly invariants: ProductIdentifierInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  /** Registered -> not archived -> valid new state -> unique SKU. */
  changeProductSku(
    state: ProductState,
    sku: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange {
    this.invariants.validateProductIsRegistered(state, products);
    this.invariants.validateIdentifiersAreModifiable(state);

    const { productId: _productId, ...proposal } = state;
    const next = this.productStateTransition.transitionProductState(state, {
      ...proposal,
      sku,
    });
    this.invariants.validateSkuIsUnique(next, products);
    return buildProductIdentifierChange(state, next, 'SKU');
  }
}
