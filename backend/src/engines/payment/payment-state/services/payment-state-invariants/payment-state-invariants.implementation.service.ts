import { SUCCESSFUL_PAYMENT_STATUS } from '../../constants/payment-state.constants.js';
import { InvalidPaymentStateError } from '../../errors/payment-state.errors.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import {
  canReturnChange,
  hasNoConfirmedAmounts,
  isNonBlankString,
  isNonNegativeSafeInteger,
  isPaymentMethod,
  isPaymentStatus,
  isPositiveSafeInteger,
  isSupportedPaymentCurrency,
} from '../../utils/payment-state.utils.js';
import { PaymentStateInvariantsService } from './payment-state-invariants.interface.service.js';

export class PaymentStateInvariantsServiceImpl extends PaymentStateInvariantsService {
  validatePaymentState(state: PaymentState): void {
    this.assertIdentity(state);
    this.assertAmounts(state);
    this.assertStatusConsistency(state);
  }

  /** Object -> paymentId -> saleId -> checkoutId -> method -> currency -> status. */
  private assertIdentity(state: PaymentState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_STATE);
    }
    if (!isNonBlankString(state.paymentId)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_ID);
    }
    if (!isNonBlankString(state.saleId)) {
      this.fail(PaymentStateErrorCode.INVALID_SALE_ID);
    }
    if (!isNonBlankString(state.checkoutId)) {
      this.fail(PaymentStateErrorCode.INVALID_CHECKOUT_ID);
    }
    if (!isPaymentMethod(state.method)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_METHOD);
    }
    if (!isSupportedPaymentCurrency(state.currency)) {
      this.fail(PaymentStateErrorCode.UNSUPPORTED_CURRENCY);
    }
    if (!isPaymentStatus(state.status)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_STATUS);
    }
  }

  /**
   * Required -> received -> applied -> change -> applied <= required ->
   * received = applied + change -> no card change.
   */
  private assertAmounts(state: PaymentState): void {
    if (!isPositiveSafeInteger(state.requiredAmount)) {
      this.fail(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT);
    }
    if (!isNonNegativeSafeInteger(state.receivedAmount)) {
      this.fail(PaymentStateErrorCode.INVALID_RECEIVED_AMOUNT);
    }
    if (!isNonNegativeSafeInteger(state.appliedAmount)) {
      this.fail(PaymentStateErrorCode.INVALID_APPLIED_AMOUNT);
    }
    if (!isNonNegativeSafeInteger(state.changeAmount)) {
      this.fail(PaymentStateErrorCode.INVALID_CHANGE_AMOUNT);
    }
    if (state.appliedAmount > state.requiredAmount) {
      this.fail(PaymentStateErrorCode.APPLIED_EXCEEDS_REQUIRED);
    }
    if (state.receivedAmount !== state.appliedAmount + state.changeAmount) {
      this.fail(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH);
    }
    if (!canReturnChange(state.method) && state.changeAmount !== 0) {
      this.fail(PaymentStateErrorCode.CARD_CHANGE_NOT_ALLOWED);
    }
  }

  /** SUCCEEDED: card exact -> fully applied; otherwise nothing confirmed. */
  private assertStatusConsistency(state: PaymentState): void {
    if (state.status !== SUCCESSFUL_PAYMENT_STATUS) {
      if (!hasNoConfirmedAmounts(state)) {
        this.fail(PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED);
      }
      return;
    }
    if (
      !canReturnChange(state.method) &&
      state.receivedAmount !== state.requiredAmount
    ) {
      this.fail(PaymentStateErrorCode.CARD_AMOUNT_MISMATCH);
    }
    if (state.appliedAmount !== state.requiredAmount) {
      this.fail(PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED);
    }
  }

  private fail(code: PaymentStateErrorCode): never {
    throw new InvalidPaymentStateError(code);
  }
}
