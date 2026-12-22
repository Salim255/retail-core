import { CURRENCY_PATTERN } from '../../../sale-state/constants/sale-state.constants.js';
import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CUSTOMER_CHANGEABLE_SALE_STATUSES } from '../../constants/sale-manager.constants.js';
import { InvalidSaleChangeError } from '../../errors/sale-manager.errors.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';
import {
  findSaleById,
  isNonBlankString,
} from '../../utils/sale-manager.utils.js';
import { SaleChangeInvariantsService } from './sale-change-invariants.interface.service.js';

export class SaleChangeInvariantsServiceImpl extends SaleChangeInvariantsService {
  constructor(private readonly saleState: SaleStateService) {
    super();
  }

  validateSaleCreationRequest(request: SaleCreationRequest): void {
    if (typeof request !== 'object' || request === null) {
      this.fail(SaleChangeErrorCode.INVALID_SALE_CREATION_REQUEST);
    }
    if (!isNonBlankString(request.locationId)) {
      this.fail(SaleChangeErrorCode.INVALID_LOCATION_ID);
    }
    if (!isNonBlankString(request.cashierId)) {
      this.fail(SaleChangeErrorCode.INVALID_CASHIER_ID);
    }
    if (
      typeof request.currency !== 'string' ||
      !CURRENCY_PATTERN.test(request.currency)
    ) {
      this.fail(SaleChangeErrorCode.INVALID_CURRENCY);
    }
  }

  assertSaleIdIsValid(saleId: string): void {
    if (!isNonBlankString(saleId)) {
      this.fail(SaleChangeErrorCode.INVALID_SALE_ID);
    }
  }

  assertSalesCollectionIsValid(existingSales: readonly SaleState[]): void {
    if (
      !Array.isArray(existingSales) ||
      !existingSales.every((sale) => typeof sale === 'object' && sale !== null)
    ) {
      this.fail(SaleChangeErrorCode.INVALID_EXISTING_SALES);
    }
  }

  assertSaleIdIsUnique(
    saleId: string,
    existingSales: readonly SaleState[],
  ): void {
    if (findSaleById(existingSales, saleId) !== null) {
      this.fail(SaleChangeErrorCode.DUPLICATE_SALE_ID);
    }
  }

  assertSaleIdIsPermanent(before: SaleState, after: SaleState): void {
    if (after.saleId !== before.saleId) {
      this.fail(SaleChangeErrorCode.SALE_ID_CHANGED);
    }
  }

  validateCustomerId(customerId: string): void {
    if (!isNonBlankString(customerId)) {
      this.fail(SaleChangeErrorCode.INVALID_CUSTOMER_ID);
    }
  }

  validateSaleIsOpen(state: SaleState): void {
    this.saleState.validateSaleState(state);
    if (!CUSTOMER_CHANGEABLE_SALE_STATUSES.includes(state.status)) {
      this.fail(SaleChangeErrorCode.SALE_NOT_OPEN);
    }
  }

  validateSaleIsAnonymous(state: SaleState): void {
    if (state.customerId !== null) {
      this.fail(SaleChangeErrorCode.CUSTOMER_ALREADY_ASSIGNED);
    }
  }

  validateSaleHasCustomer(state: SaleState): void {
    if (state.customerId === null) {
      this.fail(SaleChangeErrorCode.NO_CUSTOMER_ASSIGNED);
    }
  }

  private fail(code: SaleChangeErrorCode): never {
    throw new InvalidSaleChangeError(code);
  }
}
