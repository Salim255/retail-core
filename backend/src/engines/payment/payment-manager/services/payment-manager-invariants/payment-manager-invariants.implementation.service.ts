import { PaymentLifecycleManagerService } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { CheckoutStateInvariantsService } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SalePricingCalculatorService } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.interface.service.js';
import { SaleStateService } from '../../../../seles/sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { DEFAULT_PAYMENT_CURRENCY } from '../../../../payment/payment-state/constants/payment-state.constants.js';
import { PaymentStateService } from '../../../../payment/payment-state/services/payment-state.interface.service.js';
import { PaymentMethod } from '../../../../payment/payment-state/types/payment-method.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import {
  PAYABLE_CHECKOUT_STATUS,
  PAYABLE_SALE_STATUS,
} from '../../constants/payment-manager.constants.js';
import { InvalidPaymentManagementError } from '../../errors/payment-manager.errors.js';
import { CreatePaymentCommand } from '../../types/create-payment-command.type.js';
import { PaymentManagerErrorCode } from '../../types/payment-manager-error-code.enum.js';
import {
  hasDuplicates,
  hasOnlyCommandFields,
  isNonBlankString,
  isPaymentMethod,
  isSuccessfulPayment,
  toMinorUnits,
} from '../../utils/payment-manager.utils.js';
import { PaymentManagerInvariantsService } from './payment-manager-invariants.interface.service.js';

export class PaymentManagerInvariantsServiceImpl extends PaymentManagerInvariantsService {
  constructor(
    private readonly paymentState: PaymentStateService,
    private readonly saleState: SaleStateService,
    private readonly checkoutStateInvariants: CheckoutStateInvariantsService,
    private readonly salePricing: SalePricingCalculatorService,
    private readonly paymentLifecycle: PaymentLifecycleManagerService,
  ) {
    super();
  }

  validateCreatePaymentCommand(command: CreatePaymentCommand): void {
    if (typeof command !== 'object' || command === null) {
      this.fail(PaymentManagerErrorCode.INVALID_PAYMENT_COMMAND);
    }
  }

  validateCommandHasOnlyKnownProperties(command: CreatePaymentCommand): void {
    if (!hasOnlyCommandFields(command)) {
      this.fail(PaymentManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validatePaymentId(paymentId: string): void {
    if (!isNonBlankString(paymentId)) {
      this.fail(PaymentManagerErrorCode.INVALID_PAYMENT_ID);
    }
  }

  validateSaleId(saleId: string): void {
    if (!isNonBlankString(saleId)) {
      this.fail(PaymentManagerErrorCode.INVALID_SALE_ID);
    }
  }

  validateCheckoutId(checkoutId: string): void {
    if (!isNonBlankString(checkoutId)) {
      this.fail(PaymentManagerErrorCode.INVALID_CHECKOUT_ID);
    }
  }

  validatePaymentMethod(method: PaymentMethod): void {
    if (!isPaymentMethod(method)) {
      this.fail(PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_METHOD);
    }
  }

  validateSaleState(sale: SaleState): void {
    this.saleState.validateSaleState(sale);
  }

  validateCheckoutState(checkout: CheckoutState): void {
    this.checkoutStateInvariants.validateCheckoutState(checkout);
  }

  validateCommandMatchesSale(
    command: CreatePaymentCommand,
    sale: SaleState,
  ): void {
    if (command.saleId !== sale.saleId) {
      this.fail(PaymentManagerErrorCode.SALE_ID_MISMATCH);
    }
  }

  validateCommandMatchesCheckout(
    command: CreatePaymentCommand,
    checkout: CheckoutState,
  ): void {
    if (command.checkoutId !== checkout.checkoutId) {
      this.fail(PaymentManagerErrorCode.CHECKOUT_ID_MISMATCH);
    }
  }

  validateCheckoutBelongsToSale(
    sale: SaleState,
    checkout: CheckoutState,
  ): void {
    if (
      checkout.saleId !== sale.saleId ||
      checkout.locationId !== sale.locationId
    ) {
      this.fail(PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH);
    }
  }

  validateSaleIsPendingPayment(sale: SaleState): void {
    if (sale.status !== PAYABLE_SALE_STATUS) {
      this.fail(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT);
    }
  }

  validateCheckoutIsPrepared(checkout: CheckoutState): void {
    if (checkout.status !== PAYABLE_CHECKOUT_STATUS) {
      this.fail(PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED);
    }
  }

  validatePaymentIsRequired(checkout: CheckoutState): void {
    if (checkout.requiredAmount <= 0) {
      this.fail(PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED);
    }
  }

  validateCheckoutAmountMatchesSale(
    sale: SaleState,
    checkout: CheckoutState,
  ): void {
    const saleTotal = toMinorUnits(this.salePricing.calculateSaleTotal(sale));
    if (checkout.requiredAmount !== saleTotal) {
      this.fail(PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH);
    }
  }

  validateCurrenciesMatch(sale: SaleState, checkout: CheckoutState): void {
    if (sale.currency !== checkout.currency) {
      this.fail(PaymentManagerErrorCode.CURRENCY_MISMATCH);
    }
  }

  validateCheckoutCurrencyIsPayable(checkout: CheckoutState): void {
    if (checkout.currency !== DEFAULT_PAYMENT_CURRENCY) {
      this.fail(PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_CURRENCY);
    }
  }

  validatePaymentCollection(payments: readonly PaymentState[]): void {
    if (!Array.isArray(payments)) {
      this.fail(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION);
    }
    for (const payment of payments) {
      this.paymentState.validatePaymentState(payment);
    }
    if (hasDuplicates(payments.map((payment) => payment.paymentId))) {
      this.fail(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD);
    }
  }

  validatePaymentIdIsUnique(
    paymentId: string,
    payments: readonly PaymentState[],
  ): void {
    if (payments.some((payment) => payment.paymentId === paymentId)) {
      this.fail(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID);
    }
  }

  validatePaymentSaleMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void {
    if (payment.saleId !== checkout.saleId) {
      this.fail(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH);
    }
  }

  validatePaymentAmountMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void {
    if (payment.requiredAmount !== checkout.requiredAmount) {
      this.fail(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH);
    }
  }

  validatePaymentCurrencyMatchesCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void {
    if (payment.currency !== checkout.currency) {
      this.fail(PaymentManagerErrorCode.PAYMENT_CURRENCY_MISMATCH);
    }
  }

  validateAtMostOneSuccessfulPayment(
    checkoutPayments: readonly PaymentState[],
  ): void {
    if (checkoutPayments.filter(isSuccessfulPayment).length > 1) {
      this.fail(PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS);
    }
  }

  validateCheckoutIsNotPaid(checkoutPayments: readonly PaymentState[]): void {
    if (checkoutPayments.some(isSuccessfulPayment)) {
      this.fail(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID);
    }
  }

  validateNoUnresolvedPayment(checkoutPayments: readonly PaymentState[]): void {
    if (
      checkoutPayments.some((payment) =>
        this.paymentLifecycle.isUnresolvedPayment(payment),
      )
    ) {
      this.fail(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT);
    }
  }

  private fail(code: PaymentManagerErrorCode): never {
    throw new InvalidPaymentManagementError(code);
  }
}
