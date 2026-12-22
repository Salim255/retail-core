import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductIdentifierChange } from '../types/product-identifier-change.type.js';
import { ProductIdentifierType } from '../types/product-identifier-type.type.js';
import { ProductIdentifierBarcodeAssignmentService } from './product-identifier-barcode-assignment/product-identifier-barcode-assignment.interface.service.js';
import { ProductIdentifierBarcodeRemovalService } from './product-identifier-barcode-removal/product-identifier-barcode-removal.interface.service.js';
import { ProductIdentifierLookupService } from './product-identifier-lookup/product-identifier-lookup.interface.service.js';
import { ProductIdentifierManagerService } from './product-identifier-manager.interface.service.js';
import { ProductIdentifierRegistrationService } from './product-identifier-registration/product-identifier-registration.interface.service.js';
import { ProductIdentifierSkuChangeService } from './product-identifier-sku-change/product-identifier-sku-change.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class ProductIdentifierManagerServiceImpl extends ProductIdentifierManagerService {
  constructor(
    private readonly registration: ProductIdentifierRegistrationService,
    private readonly skuChange: ProductIdentifierSkuChangeService,
    private readonly barcodeAssignment: ProductIdentifierBarcodeAssignmentService,
    private readonly barcodeRemoval: ProductIdentifierBarcodeRemovalService,
    private readonly lookup: ProductIdentifierLookupService,
  ) {
    super();
  }

  validateNewProductIdentifiers(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    this.registration.validateNewProductIdentifiers(state, products);
  }

  changeProductSku(
    state: ProductState,
    sku: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange {
    return this.skuChange.changeProductSku(state, sku, products);
  }

  assignProductBarcode(
    state: ProductState,
    barcode: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange {
    return this.barcodeAssignment.assignProductBarcode(
      state,
      barcode,
      products,
    );
  }

  removeProductBarcode(state: ProductState): ProductIdentifierChange {
    return this.barcodeRemoval.removeProductBarcode(state);
  }

  findProductByIdentifier(
    identifierType: ProductIdentifierType,
    value: string,
    products: readonly ProductState[],
  ): ProductState | null {
    return this.lookup.findProductByIdentifier(identifierType, value, products);
  }
}
