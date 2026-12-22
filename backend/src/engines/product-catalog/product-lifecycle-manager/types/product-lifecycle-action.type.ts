/**
 * The business steps of a product's life:
 * - ACTIVATE    a prepared (DRAFT) product goes on sale for the first time
 * - DEACTIVATE  an ACTIVE product is temporarily disabled
 * - REACTIVATE  an INACTIVE product goes back on sale
 * - ARCHIVE      a product is permanently archived (ARCHIVED)
 */
export type ProductLifecycleAction =
  'ACTIVATE' | 'DEACTIVATE' | 'REACTIVATE' | 'ARCHIVE';
