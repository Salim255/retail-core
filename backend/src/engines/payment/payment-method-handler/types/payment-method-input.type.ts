import { CardExecutionEvidence } from './card-execution-evidence.type.js';
import { CardPaymentCommand } from './card-payment-command.type.js';
import { CashExecutionEvidence } from './cash-execution-evidence.type.js';
import { CashPaymentCommand } from './cash-payment-command.type.js';

/** Each payment method with its own command and evidence. */
export type PaymentMethodInput =
  | {
      readonly method: 'CASH';
      readonly command: CashPaymentCommand;
      readonly evidence: CashExecutionEvidence;
    }
  | {
      readonly method: 'CARD';
      readonly command: CardPaymentCommand;
      readonly evidence: CardExecutionEvidence;
    };
