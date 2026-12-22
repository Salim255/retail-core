import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateInvariantsService } from '../payment-state-invariants/payment-state-invariants.interface.service.js';
import { PaymentStateIdentityService } from './payment-state-identity.interface.service.js';

export class PaymentStateIdentityServiceImpl extends PaymentStateIdentityService {
  constructor(private readonly invariants: PaymentStateInvariantsService) {
    super();
  }

  getPaymentIdentity(state: PaymentState): string {
    this.invariants.validatePaymentState(state);
    return state.paymentId;
  }
}
