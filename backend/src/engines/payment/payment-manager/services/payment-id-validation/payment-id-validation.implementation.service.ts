import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { PaymentManagerInvariantsService } from '../payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentIdValidationService } from './payment-id-validation.interface.service.js';

export class PaymentIdValidationServiceImpl extends PaymentIdValidationService {
  constructor(private readonly invariants: PaymentManagerInvariantsService) {
    super();
  }

  assertPaymentIdIsUnique(
    paymentId: string,
    existingPayments: readonly PaymentState[],
  ): void {
    this.invariants.validatePaymentId(paymentId);
    this.invariants.validatePaymentCollection(existingPayments);
    this.invariants.validatePaymentIdIsUnique(paymentId, existingPayments);
  }
}
