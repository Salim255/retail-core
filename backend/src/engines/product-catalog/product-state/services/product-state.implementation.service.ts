import { NewProductDefinition } from '../types/new-product-definition.type.js';
import { ProductCapabilities } from '../types/product-capabilities.type.js';
import { ProductIdentity } from '../types/product-identity.type.js';
import { ProductState } from '../types/product-state.type.js';
import { ProductStateCapabilitiesService } from './product-state-capabilities/product-state-capabilities.interface.service.js';
import { ProductStateCreationService } from './product-state-creation/product-state-creation.interface.service.js';
import { ProductStateIdentityService } from './product-state-identity/product-state-identity.interface.service.js';
import { ProductStateInvariantsService } from './product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateService } from './product-state.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class ProductStateServiceImpl extends ProductStateService {
  constructor(
    private readonly invariants: ProductStateInvariantsService,
    private readonly creation: ProductStateCreationService,
    private readonly identity: ProductStateIdentityService,
    private readonly capabilities: ProductStateCapabilitiesService,
  ) {
    super();
  }

  createProductState(definition: NewProductDefinition): ProductState {
    return this.creation.createProductState(definition);
  }

  validateProductState(state: ProductState): void {
    this.invariants.validateProductState(state);
  }

  getProductIdentity(state: ProductState): ProductIdentity {
    return this.identity.getProductIdentity(state);
  }

  getProductCapabilities(state: ProductState): ProductCapabilities {
    return this.capabilities.getProductCapabilities(state);
  }

  canStockProduct(state: ProductState): boolean {
    return this.capabilities.canStockProduct(state);
  }

  canSellProduct(state: ProductState): boolean {
    return this.capabilities.canSellProduct(state);
  }

  canPurchaseProduct(state: ProductState): boolean {
    return this.capabilities.canPurchaseProduct(state);
  }
}
