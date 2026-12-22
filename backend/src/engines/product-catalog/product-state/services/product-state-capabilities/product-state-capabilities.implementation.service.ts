import { PRODUCT_CAPABILITIES_BY_STATUS } from '../../constants/product-state.constants.js';
import {
  ProductCapabilities,
  ProductState,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsService } from '../product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateCapabilitiesService } from './product-state-capabilities.interface.service.js';

export class ProductStateCapabilitiesServiceImpl extends ProductStateCapabilitiesService {
  constructor(private readonly invariants: ProductStateInvariantsService) {
    super();
  }

  getProductCapabilities(state: ProductState): ProductCapabilities {
    this.invariants.validateProductState(state);
    return PRODUCT_CAPABILITIES_BY_STATUS[state.status];
  }

  canStockProduct(state: ProductState): boolean {
    return this.getProductCapabilities(state).canBeStocked;
  }

  canSellProduct(state: ProductState): boolean {
    return this.getProductCapabilities(state).canBeSold;
  }

  canPurchaseProduct(state: ProductState): boolean {
    return this.getProductCapabilities(state).canBePurchased;
  }
}
