/**
 * Where a product is in its business lifecycle:
 * - DRAFT     The product is being prepared. It is not yet eligible for sale.
 * - ACTIVE    The product is enabled for normal commercial operations.
 * - INACTIVE  The product is temporarily disabled but may be reactivated.
 * - ARCHIVED  The product is permanently retired from normal commercial
 *             operations.
 */
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
