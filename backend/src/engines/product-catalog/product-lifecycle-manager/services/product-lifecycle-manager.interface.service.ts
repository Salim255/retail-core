import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductLifecycleAction } from '../types/product-lifecycle-action.type.js';
import { ProductLifecycleChange } from '../types/product-lifecycle-change.type.js';

/**
 * Product Lifecycle Manager: controls how a product progresses through its
 * business lifetime, from creation to archival. A product does not
 * become sellable just because it was defined: it is prepared (DRAFT),
 * activated, possibly disabled and reactivated, and finally archived.
 *
 * Statuses:
 * - DRAFT     The product is being prepared. It is not yet eligible for sale.
 * - ACTIVE    The product is enabled for normal commercial operations.
 * - INACTIVE  The product is temporarily disabled but may be reactivated.
 * - ARCHIVED  The product is permanently retired from normal commercial
 *             operations.
 *
 *   DRAFT --activate--> ACTIVE --deactivate--> INACTIVE
 *                         ^-------reactivate-------/
 *   any of the above --archive--> ARCHIVED (final)
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - product-lifecycle-invariants    allowed steps, readiness for sale
 * - product-lifecycle-transition    shared mechanics of a step (internal)
 * - product-lifecycle-activation    DRAFT -> ACTIVE, once ready
 * - product-lifecycle-deactivation  ACTIVE -> INACTIVE
 * - product-lifecycle-reactivation  INACTIVE -> ACTIVE, still ready
 * - product-lifecycle-archival      DRAFT | ACTIVE | INACTIVE -> ARCHIVED
 * - product-lifecycle-actions       which steps are available now
 *
 * Only the status changes; every step returns the new immutable state with
 * the previous and new status. Status transitions themselves are still
 * validated by Product State.
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class ProductLifecycleManagerService {
  /** @see ProductLifecycleActivationService.activateProduct */
  abstract activateProduct(state: ProductState): ProductLifecycleChange;

  /** @see ProductLifecycleDeactivationService.deactivateProduct */
  abstract deactivateProduct(state: ProductState): ProductLifecycleChange;

  /** @see ProductLifecycleReactivationService.reactivateProduct */
  abstract reactivateProduct(state: ProductState): ProductLifecycleChange;

  /** @see ProductLifecycleArchivalService.archiveProduct */
  abstract archiveProduct(state: ProductState): ProductLifecycleChange;

  /** @see ProductLifecycleActionsService.getAvailableLifecycleActions */
  abstract getAvailableLifecycleActions(
    state: ProductState,
  ): readonly ProductLifecycleAction[];
}
