import {
  ProductIdentity,
  ProductState,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsService } from '../product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateIdentityService } from './product-state-identity.interface.service.js';

export class ProductStateIdentityServiceImpl extends ProductStateIdentityService {
  constructor(private readonly invariants: ProductStateInvariantsService) {
    super();
  }

  getProductIdentity(state: ProductState): ProductIdentity {
    this.invariants.validateProductState(state);
    return Object.freeze({ productId: state.productId });
  }
}
