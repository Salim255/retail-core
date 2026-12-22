import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierChange } from '../../types/product-identifier-manager.types.js';
import { buildProductIdentifierChange } from '../../utils/product-identifier-manager.utils.js';
import { ProductIdentifierInvariantsService } from '../product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierBarcodeRemovalService } from './product-identifier-barcode-removal.interface.service.js';

export class ProductIdentifierBarcodeRemovalServiceImpl extends ProductIdentifierBarcodeRemovalService {
  constructor(
    private readonly invariants: ProductIdentifierInvariantsService,
    private readonly productState: ProductStateService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  /** Valid state -> not archived -> transition. */
  removeProductBarcode(state: ProductState): ProductIdentifierChange {
    this.productState.validateProductState(state);
    this.invariants.validateIdentifiersAreModifiable(state);

    const { productId: _productId, ...proposal } = state;
    const next = this.productStateTransition.transitionProductState(state, {
      ...proposal,
      barcode: null,
    });
    return buildProductIdentifierChange(state, next, 'BARCODE');
  }
}
