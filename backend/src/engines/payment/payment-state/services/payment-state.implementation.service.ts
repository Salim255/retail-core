import { CreatePaymentStateInput } from '../types/create-payment-state-input.type.js';
import { PaymentState } from '../types/payment-state.type.js';
import { PaymentStateCreationService } from './payment-state-creation/payment-state-creation.interface.service.js';
import { PaymentStateIdentityService } from './payment-state-identity/payment-state-identity.interface.service.js';
import { PaymentStateInvariantsService } from './payment-state-invariants/payment-state-invariants.interface.service.js';
import { PaymentStateService } from './payment-state.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class PaymentStateServiceImpl extends PaymentStateService {
  constructor(
    private readonly invariants: PaymentStateInvariantsService,
    private readonly creation: PaymentStateCreationService,
    private readonly identity: PaymentStateIdentityService,
  ) {
    super();
  }

  createPaymentState(input: CreatePaymentStateInput): PaymentState {
    return this.creation.createPaymentState(input);
  }

  validatePaymentState(state: PaymentState): void {
    this.invariants.validatePaymentState(state);
  }

  getPaymentIdentity(state: PaymentState): string {
    return this.identity.getPaymentIdentity(state);
  }
}
