import { ProductState } from '../../types/product-state.type.js';
import { ProposedProductState } from '../../types/proposed-product-state.type.js';

/**
 * Product State Transition: internal domain mechanism that moves a valid
 * product state to a proposed one. It is meant for other product catalog
 * components and is deliberately not part of the public ProductStateService
 * contract.
 *
 * Transition rules, checked in this order after both states are validated:
 * - product id never changes (it is always taken from the current state)
 * - status may stay the same or follow the lifecycle:
 *   DRAFT -> ACTIVE | ARCHIVED
 *   ACTIVE -> INACTIVE | ARCHIVED
 *   INACTIVE -> ACTIVE | ARCHIVED
 *   ARCHIVED is final
 * - SKU may only change while the current status is DRAFT
 */
export abstract class ProductStateTransitionService {
  /**
   * Returns a new immutable state built from the proposal; the current
   * state is never modified, whether the transition succeeds or fails.
   * @throws InvalidProductStateError if either state is invalid or a
   *   transition rule is broken.
   */
  abstract transitionProductState(
    current: ProductState,
    proposed: ProposedProductState,
  ): ProductState;
}
