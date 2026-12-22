import { IMMUTABLE_PAYMENT_FIELDS } from '../../constants/payment-state.constants.js';
import { InvalidPaymentStateError } from '../../errors/payment-state.errors.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateChanges } from '../../types/payment-state-changes.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import {
  applyPaymentStateChanges,
  arePaymentStatesEqual,
  isChangeablePaymentField,
  isTerminalPaymentStatus,
} from '../../utils/payment-state.utils.js';
import { PaymentStateInvariantsService } from '../payment-state-invariants/payment-state-invariants.interface.service.js';
import { PaymentStateTransitionService } from './payment-state-transition.interface.service.js';

export class PaymentStateTransitionServiceImpl extends PaymentStateTransitionService {
  constructor(private readonly invariants: PaymentStateInvariantsService) {
    super();
  }

  /**
   * Current valid -> changes object -> no permanent field changed -> only
   * changeable fields -> not terminal -> result valid.
   */
  transitionPaymentState(
    currentState: PaymentState,
    changes: PaymentStateChanges,
  ): PaymentState {
    this.invariants.validatePaymentState(currentState);
    if (typeof changes !== 'object' || changes === null) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_CHANGES);
    }
    this.assertPermanentFieldsKept(currentState, changes);

    const next = applyPaymentStateChanges(currentState, changes);
    if (
      isTerminalPaymentStatus(currentState.status) &&
      !arePaymentStatesEqual(currentState, next)
    ) {
      this.fail(PaymentStateErrorCode.TERMINAL_PAYMENT_CHANGE_NOT_ALLOWED);
    }
    this.invariants.validatePaymentState(next);
    return Object.freeze(next);
  }

  /**
   * A permanent field may only be restated with its current value; any
   * other field outside PaymentStateChanges is rejected.
   */
  private assertPermanentFieldsKept(
    current: PaymentState,
    changes: PaymentStateChanges,
  ): void {
    for (const [field, value] of Object.entries(changes)) {
      const code = IMMUTABLE_PAYMENT_FIELDS[field as keyof PaymentState];
      if (code !== undefined) {
        if (value !== current[field as keyof PaymentState]) {
          this.fail(code);
        }
      } else if (!isChangeablePaymentField(field)) {
        this.fail(PaymentStateErrorCode.INVALID_PAYMENT_CHANGES);
      }
    }
  }

  private fail(code: PaymentStateErrorCode): never {
    throw new InvalidPaymentStateError(code);
  }
}
