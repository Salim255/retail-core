import { CURRENCY_PATTERN } from '../../../sale-state/constants/sale-state.constants.js';
import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CUSTOMER_CHANGEABLE_SALE_STATUSES } from '../../constants/sale-manager.constants.js';
import { InvalidSaleChangeError } from '../../errors/sale-manager.errors.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';
import { isNonBlankString } from '../../utils/sale-manager.utils.js';
import { SaleChangeInvariantsService } from './sale-change-invariants.interface.service.js';

export class SaleChangeInvariantsServiceImpl extends SaleChangeInvariantsService {
  constructor(private readonly saleState: SaleStateService) {
    super();
  }

  validateSaleInitiation(initiation: SaleInitiation): void {
    if (typeof initiation !== 'object' || initiation === null) {
      this.fail(SaleChangeErrorCode.INVALID_SALE_INITIATION);
    }
    if (!isNonBlankString(initiation.cashierId)) {
      this.fail(SaleChangeErrorCode.INVALID_CASHIER_ID);
    }
    if (!isNonBlankString(initiation.locationId)) {
      this.fail(SaleChangeErrorCode.INVALID_LOCATION_ID);
    }
    if (
      typeof initiation.currency !== 'string' ||
      !CURRENCY_PATTERN.test(initiation.currency)
    ) {
      this.fail(SaleChangeErrorCode.INVALID_CURRENCY);
    }
  }

  validateExistingSales(existingSales: readonly SaleState[]): void {
    if (
      !Array.isArray(existingSales) ||
      !existingSales.every((sale) => typeof sale === 'object' && sale !== null)
    ) {
      this.fail(SaleChangeErrorCode.INVALID_EXISTING_SALES);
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
