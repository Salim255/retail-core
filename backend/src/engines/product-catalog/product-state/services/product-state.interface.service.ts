import { NewProductDefinition } from '../types/new-product-definition.type.js';
import { ProductCapabilities } from '../types/product-capabilities.type.js';
import { ProductIdentity } from '../types/product-identity.type.js';
import { ProductState } from '../types/product-state.type.js';

/**
 * Product State: represents the current business definition of a product
 * and guarantees that this definition remains valid. It is the fundamental
 * business object of the Product Catalog Engine, as Stock State is for the
 * Inventory Engine: before a product can be stocked, sold or purchased, the
 * system needs to know what that product is.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - product-state-invariants    enforces the product invariants
 * - product-state-creation      defines new products (always DRAFT)
 * - product-state-identity      the permanent product identity
 * - product-state-capabilities  can it be stocked / sold / purchased?
 * - product-state-transition    internal: moves a state to a new definition
 *
 * Not responsible for: managing categories, price history or promotions,
 * storing or listing products, generating ids, or inventory quantities
 * (Inventory Engine).
 *
 * Every operation is synchronous, deterministic and framework-independent.
 * Invalid input is rejected with an InvalidProductStateError.
 * Transitions are deliberately not part of this contract.
 */
export abstract class ProductStateService {
  /** @see ProductStateCreationService.createProductState */
  abstract createProductState(definition: NewProductDefinition): ProductState;

  /** @see ProductStateInvariantsService.validateProductState */
  abstract validateProductState(state: ProductState): void;

  /** @see ProductStateIdentityService.getProductIdentity */
  abstract getProductIdentity(state: ProductState): ProductIdentity;

  /** @see ProductStateCapabilitiesService.getProductCapabilities */
  abstract getProductCapabilities(state: ProductState): ProductCapabilities;

  /** @see ProductStateCapabilitiesService.canStockProduct */
  abstract canStockProduct(state: ProductState): boolean;

  /** @see ProductStateCapabilitiesService.canSellProduct */
  abstract canSellProduct(state: ProductState): boolean;

  /** @see ProductStateCapabilitiesService.canPurchaseProduct */
  abstract canPurchaseProduct(state: ProductState): boolean;
}
