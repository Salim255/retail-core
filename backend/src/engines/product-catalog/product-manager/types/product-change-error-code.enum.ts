/** Identifies which product management rule was violated. */
export enum ProductChangeErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  NO_FIELDS_TO_UPDATE = 'NO_FIELDS_TO_UPDATE',
  INVALID_CATEGORY_ASSIGNMENT = 'INVALID_CATEGORY_ASSIGNMENT',
  PRODUCT_ARCHIVED = 'PRODUCT_ARCHIVED',
}
