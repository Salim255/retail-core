import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { SaleChangeErrorCode } from '../types/sale-change-error-code.enum.js';

/** Every sale id starts with this prefix: SAL-001, SAL-002, ... */
export const SALE_ID_PREFIX = 'SAL-';

/** Sale numbers are zero-padded to at least this many digits. */
export const SALE_NUMBER_MIN_DIGITS = 3;

/** The number given to the very first sale. */
export const FIRST_SALE_NUMBER = 1;

/** A sale id issued by the Sale Manager; captures the sale number. */
export const SALE_ID_PATTERN = /^SAL-(\d+)$/;

/** Statuses in which a customer may be assigned or removed. */
export const CUSTOMER_CHANGEABLE_SALE_STATUSES: readonly SaleStatus[] =
  Object.freeze(['OPEN']);

export const SALE_CHANGE_ERROR_MESSAGES: Readonly<
  Record<SaleChangeErrorCode, string>
> = Object.freeze({
  [SaleChangeErrorCode.INVALID_SALE_INITIATION]:
    'Sale initiation must be an object with the cashier, location and currency',
  [SaleChangeErrorCode.INVALID_CASHIER_ID]:
    'The cashier id must be a non-blank string',
  [SaleChangeErrorCode.INVALID_LOCATION_ID]:
    'The location id must be a non-blank string',
  [SaleChangeErrorCode.INVALID_CURRENCY]:
    'The currency must be a 3-letter ISO 4217 code, e.g. EUR',
  [SaleChangeErrorCode.INVALID_EXISTING_SALES]:
    'Existing sales must be a list of sales',
  [SaleChangeErrorCode.INVALID_CUSTOMER_ID]:
    'The customer id must be a non-blank string',
  [SaleChangeErrorCode.SALE_NOT_OPEN]:
    'The customer can only be assigned or removed while the sale is open',
  [SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED]:
    'The sale is already associated with a customer; remove it first',
  [SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED]:
    'The sale is already an anonymous purchase',
});
