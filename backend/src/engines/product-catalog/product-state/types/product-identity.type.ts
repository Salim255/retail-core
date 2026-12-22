/**
 * The permanent identity of a product: the part that never changes for its
 * whole life. The SKU is not part of it, because it may change while DRAFT.
 */
export interface ProductIdentity {
  readonly productId: string;
}
