import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import {
  NewProductDefinition,
  ProductState,
} from '../../../product-state/types/product-state.types.js';
import { ProductCreationService } from './product-creation.interface.service.js';

export class ProductCreationServiceImpl extends ProductCreationService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  createProduct(definition: NewProductDefinition): ProductState {
    return this.productState.createProductState(definition);
  }
}
