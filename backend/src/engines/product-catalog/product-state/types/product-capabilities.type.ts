/** What the business may do with a product, derived from its status. */
export interface ProductCapabilities {
  readonly canBeStocked: boolean;
  readonly canBeSold: boolean;
  readonly canBePurchased: boolean;
}
