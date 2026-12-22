import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodCardHandlingService } from '../payment-method-card-handling/payment-method-card-handling.interface.service.js';
import { PaymentMethodCashHandlingService } from '../payment-method-cash-handling/payment-method-cash-handling.interface.service.js';
import { PaymentMethodInvariantsService } from '../payment-method-invariants/payment-method-invariants.interface.service.js';
import { PaymentMethodSelectionService } from './payment-method-selection.interface.service.js';

export class PaymentMethodSelectionServiceImpl extends PaymentMethodSelectionService {
  constructor(
    private readonly invariants: PaymentMethodInvariantsService,
    private readonly cashHandling: PaymentMethodCashHandlingService,
    private readonly cardHandling: PaymentMethodCardHandlingService,
  ) {
    super();
  }

  handlePaymentMethod(
    currentPayment: PaymentState,
    input: PaymentMethodInput,
  ): PaymentMethodResult {
    this.validateSelection(currentPayment, input);
    switch (input.method) {
      case 'CASH':
        return this.cashHandling.handleCashPayment(
          currentPayment,
          input.command,
          input.evidence,
        );
      case 'CARD':
        return this.cardHandling.handleCardPayment(
          currentPayment,
          input.command,
          input.evidence,
        );
    }
  }

  resolvePaymentMethod(
    currentPayment: PaymentState,
    originalInput: PaymentMethodInput,
  ): PaymentMethodResult {
    this.validateSelection(currentPayment, originalInput);
    switch (originalInput.method) {
      case 'CASH':
        return this.cashHandling.resolveCashPayment(
          currentPayment,
          originalInput.command,
          originalInput.evidence,
        );
      case 'CARD':
        return this.cardHandling.resolveCardPayment(
          currentPayment,
          originalInput.command,
          originalInput.evidence,
        );
    }
  }

  private validateSelection(
    payment: PaymentState,
    input: PaymentMethodInput,
  ): void {
    this.invariants.validatePaymentMethodInput(input);
    this.invariants.validateInputHasOnlyKnownProperties(input);
    this.invariants.validatePaymentMethodIsSupported(input.method);
    this.invariants.validatePaymentState(payment);
    this.invariants.validateMethodMatchesPayment(payment, input.method);
  }
}
