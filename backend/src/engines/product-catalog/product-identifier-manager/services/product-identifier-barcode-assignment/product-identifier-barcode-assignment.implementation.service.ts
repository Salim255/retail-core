import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { InvalidProductIdentifierError } from '../../errors/product-identifier-manager.errors.js';
import { ProductIdentifierChange } from '../../types/product-identifier-change.type.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { buildProductIdentifierChange } from '../../utils/product-identifier-manager.utils.js';
import { ProductIdentifierInvariantsService } from '../product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierBarcodeAssignmentService } from './product-identifier-barcode-assignment.interface.service.js';

export class ProductIdentifierBarcodeAssignmentServiceImpl extends ProductIdentifierBarcodeAssignmentService {
  constructor(
    private readonly invariants: ProductIdentifierInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  /** Barcode given -> registered -> not archived -> valid new state -> unique. */
  assignProductBarcode(
    state: ProductState,
    barcode: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange {
    if (typeof barcode !== 'string') {
      throw new InvalidProductIdentifierError(
        ProductIdentifierErrorCode.BARCODE_REQUIRED,
      );
    }
    this.invariants.validateProductIsRegistered(state, products);
    this.invariants.validateIdentifiersAreModifiable(state);

    const { productId: _productId, ...proposal } = state;
    const next = this.productStateTransition.transitionProductState(state, {
      ...proposal,
      barcode,
    });
    this.invariants.validateBarcodeIsUnique(next, products);
    return buildProductIdentifierChange(state, next, 'BARCODE');
  }
}
