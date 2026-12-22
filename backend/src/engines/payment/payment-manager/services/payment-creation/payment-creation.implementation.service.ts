import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentStateService } from '../../../../payment/payment-state/services/payment-state.interface.service.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { CreatePaymentCommand } from '../../types/create-payment-command.type.js';
import { PaymentAttemptValidationService } from '../payment-attempt-validation/payment-attempt-validation.interface.service.js';
import { PaymentCheckoutEligibilityService } from '../payment-checkout-eligibility/payment-checkout-eligibility.interface.service.js';
import { PaymentIdValidationService } from '../payment-id-validation/payment-id-validation.interface.service.js';
import { PaymentManagerInvariantsService } from '../payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentCreationService } from './payment-creation.interface.service.js';

export class PaymentCreationServiceImpl extends PaymentCreationService {
  constructor(
    private readonly invariants: PaymentManagerInvariantsService,
    private readonly checkoutEligibility: PaymentCheckoutEligibilityService,
    private readonly paymentIdValidation: PaymentIdValidationService,
    private readonly attemptValidation: PaymentAttemptValidationService,
    private readonly paymentState: PaymentStateService,
  ) {
    super();
  }

  createPayment(
    command: CreatePaymentCommand,
    currentSale: SaleState,
    currentCheckout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): PaymentState {
    // 1. command
    this.invariants.validateCreatePaymentCommand(command);
    this.invariants.validateCommandHasOnlyKnownProperties(command);
    this.invariants.validatePaymentId(command.paymentId);
    this.invariants.validateSaleId(command.saleId);
    this.invariants.validateCheckoutId(command.checkoutId);
    this.invariants.validatePaymentMethod(command.method);
    // 2. current states
    this.invariants.validateSaleState(currentSale);
    this.invariants.validateCheckoutState(currentCheckout);
    // 3. associations
    this.invariants.validateCommandMatchesSale(command, currentSale);
    this.invariants.validateCommandMatchesCheckout(command, currentCheckout);
    // 4. checkout eligibility
    this.checkoutEligibility.assertCheckoutIsPayable(
      currentSale,
      currentCheckout,
    );
    // 5. identity
    this.paymentIdValidation.assertPaymentIdIsUnique(
      command.paymentId,
      existingPayments,
    );
    // 6. payment history
    this.attemptValidation.assertPaymentHistoryIsConsistent(
      currentCheckout,
      existingPayments,
    );
    this.attemptValidation.assertPaymentAttemptAllowed(
      currentCheckout.checkoutId,
      existingPayments,
    );
    // 7-8. requirement from the checkout, then create
    return this.paymentState.createPaymentState({
      paymentId: command.paymentId,
      saleId: currentSale.saleId,
      checkoutId: currentCheckout.checkoutId,
      method: command.method,
      requiredAmount: currentCheckout.requiredAmount,
    });
  }
}
