import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CardExecutionEvidence } from '../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../types/card-payment-command.type.js';
import { CashExecutionEvidence } from '../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../types/cash-payment-command.type.js';
import { PaymentMethodInput } from '../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../types/payment-method-result.type.js';
import { PaymentMethodCardHandlingService } from './payment-method-card-handling/payment-method-card-handling.interface.service.js';
import { PaymentMethodCashHandlingService } from './payment-method-cash-handling/payment-method-cash-handling.interface.service.js';
import { PaymentMethodHandlerService } from './payment-method-handler.interface.service.js';
import { PaymentMethodSelectionService } from './payment-method-selection/payment-method-selection.interface.service.js';

export class PaymentMethodHandlerServiceImpl extends PaymentMethodHandlerService {
  constructor(
    private readonly selection: PaymentMethodSelectionService,
    private readonly cashHandling: PaymentMethodCashHandlingService,
    private readonly cardHandling: PaymentMethodCardHandlingService,
  ) {
    super();
  }

  handlePaymentMethod(
    currentPayment: PaymentState,
    input: PaymentMethodInput,
  ): PaymentMethodResult {
    return this.selection.handlePaymentMethod(currentPayment, input);
  }

  resolvePaymentMethod(
    currentPayment: PaymentState,
    originalInput: PaymentMethodInput,
  ): PaymentMethodResult {
    return this.selection.resolvePaymentMethod(currentPayment, originalInput);
  }

  handleCashPayment(
    currentPayment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult {
    return this.cashHandling.handleCashPayment(
      currentPayment,
      command,
      evidence,
    );
  }

  handleCardPayment(
    currentPayment: PaymentState,
    command: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult {
    return this.cardHandling.handleCardPayment(
      currentPayment,
      command,
      evidence,
    );
  }
}
