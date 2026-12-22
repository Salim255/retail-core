import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SaleChangeErrorCode } from '../types/sale-change-error-code.enum.js';

/** Statuses in which a customer may be assigned or removed. */
export const CUSTOMER_CHANGEABLE_SALE_STATUSES: readonly SaleStatus[] =
  Object.freeze(['OPEN']);

export const SALE_CHANGE_ERROR_MESSAGES: Readonly<
  Record<SaleChangeErrorCode, string>
> = Object.freeze({
  [SaleChangeErrorCode.INVALID_SALE_CREATION_REQUEST]:
    'A sale creation request must be an object with the sale id, location, cashier and currency',
  [SaleChangeErrorCode.INVALID_CASHIER_ID]:
    'The cashier id must be a non-blank string',
  [SaleChangeErrorCode.INVALID_LOCATION_ID]:
    'The location id must be a non-blank string',
  [SaleChangeErrorCode.INVALID_CURRENCY]:
    'The currency must be a 3-letter ISO 4217 code, e.g. EUR',
  [SaleChangeErrorCode.INVALID_SALE_ID]: 'A sale id must be a non-blank string',
  [SaleChangeErrorCode.INVALID_EXISTING_SALES]:
    'Existing sales must be a list of sales',
  [SaleChangeErrorCode.DUPLICATE_SALE_ID]:
    'This sale id is already used by another sale, whatever its status, location or cashier; sale ids are never reused',
  [SaleChangeErrorCode.SALE_ID_CHANGED]:
    'A sale id is permanent and can never change',
  [SaleChangeErrorCode.INVALID_CUSTOMER_ID]:
    'The customer id must be a non-blank string',
  [SaleChangeErrorCode.SALE_NOT_OPEN]:
    'The customer can only be assigned or removed while the sale is open',
  [SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED]:
    'The sale is already associated with a customer; remove it first',
  [SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED]:
    'The sale is already an anonymous purchase',
});
