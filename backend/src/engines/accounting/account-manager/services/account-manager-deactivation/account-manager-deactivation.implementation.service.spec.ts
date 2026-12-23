import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../../account-state/services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerLifecycleTransitionServiceImpl } from '../../services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.implementation.service.js';
import { AccountManagerDeactivationServiceImpl } from '../../services/account-manager-deactivation/account-manager-deactivation.implementation.service.js';

describe('AccountManagerDeactivationServiceImpl', () => {
  // Account State, real services
  const stateInvariants = new AccountStateInvariantsServiceImpl();
  const accountState = new AccountStateServiceImpl(
    stateInvariants,
    new AccountStateCreationServiceImpl(stateInvariants),
    new AccountStateIdentityServiceImpl(stateInvariants),
    new AccountStateBalanceSideServiceImpl(stateInvariants),
  );
  const accountStateTransition = new AccountStateTransitionServiceImpl(
    stateInvariants,
  );
  // Account Manager, real services
  const invariants = new AccountManagerInvariantsServiceImpl(accountState);
  const lifecycle = new AccountManagerLifecycleTransitionServiceImpl(
    invariants,
    accountStateTransition,
  );
  const deactivation = new AccountManagerDeactivationServiceImpl(lifecycle);

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const bank = accountState.createAccountState({
    accountId: 'ACC-002',
    code: '1100',
    name: 'Bank',
    type: 'ASSET',
  });
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  it('ACTIVE -> INACTIVE; everything else unchanged', () => {
    const inactive = deactivation.deactivateAccount(bank, {
      accountId: 'ACC-002',
    });
    expect(inactive).toEqual({ ...bank, status: 'INACTIVE' });
    expect(Object.isFrozen(inactive)).toBe(true);
    expect(bank.status).toBe('ACTIVE');
  });

  it.each(['INACTIVE', 'ARCHIVED'] as const)(
    'rejects a %s account (AM-20)',
    (status) => {
      expect(() =>
        deactivation.deactivateAccount(withStatus(bank, status), {
          accountId: 'ACC-002',
        }),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
    },
  );

  it('rejects a command for another account (AM-21)', () => {
    expect(() =>
      deactivation.deactivateAccount(bank, { accountId: 'ACC-001' }),
    ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
  });

  it('rejects unsupported command properties', () => {
    expect(() =>
      deactivation.deactivateAccount(
        bank,
        bad({ accountId: 'ACC-002', reason: 'closed' }),
      ),
    ).toThrow(errorWith(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY));
  });
});
