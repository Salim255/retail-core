import {
  DEFAULT_PRODUCT_UNIT,
  INITIAL_PRODUCT_STATUS,
} from '../../constants/product-state.constants.js';
import {
  NewProductDefinition,
  ProductState,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsService } from '../product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateCreationService } from './product-state-creation.interface.service.js';

export class ProductStateCreationServiceImpl extends ProductStateCreationService {
  constructor(private readonly invariants: ProductStateInvariantsService) {
    super();
  }

  createProductState(definition: NewProductDefinition): ProductState {
    const state: ProductState = {
      productId: definition?.productId,
      sku: definition?.sku,
      barcode: definition?.barcode ?? null,
      name: definition?.name,
      description: definition?.description ?? '',
      categoryId: definition?.categoryId ?? null,
      unitOfMeasure: definition?.unitOfMeasure ?? DEFAULT_PRODUCT_UNIT,
      sellingPrice: definition?.sellingPrice,
      currency: definition?.currency,
      status: INITIAL_PRODUCT_STATUS,
    };
    this.invariants.validateProductState(state);
    return Object.freeze(state);
  }
}
