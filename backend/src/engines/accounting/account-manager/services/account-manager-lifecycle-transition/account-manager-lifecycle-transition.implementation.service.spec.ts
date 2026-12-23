import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../../account-state/services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerLifecycleTransitionServiceImpl } from '../../services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.implementation.service.js';

describe('AccountManagerLifecycleTransitionServiceImpl', () => {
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

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const cash = accountState.createAccountState({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: 'Physical cash held by the business',
    type: 'ASSET',
  });

  describe('assertLifecycleCommandIsValid', () => {
    it('accepts { accountId }', () => {
      expect(() =>
        lifecycle.assertLifecycleCommandIsValid({ accountId: 'ACC-001' }),
      ).not.toThrow();
    });
    it('rejects a missing command, extra properties and a blank id', () => {
      expect(() =>
        lifecycle.assertLifecycleCommandIsValid(bad(undefined)),
      ).toThrow(errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND));
      expect(() =>
        lifecycle.assertLifecycleCommandIsValid(
          bad({ accountId: 'ACC-001', status: 'ARCHIVED' }),
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY));
      expect(() =>
        lifecycle.assertLifecycleCommandIsValid({ accountId: ' ' }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID));
    });
  });

  describe('assertLifecycleTransitionAllowed', () => {
    it('checks state, then identity, then policy', () => {
      expect(() =>
        lifecycle.assertLifecycleTransitionAllowed(
          bad(null),
          { accountId: 'ACC-001' },
          'INACTIVE',
        ),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATE));
      expect(() =>
        lifecycle.assertLifecycleTransitionAllowed(
          cash,
          { accountId: 'ACC-002' },
          'ARCHIVED',
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
      expect(() =>
        lifecycle.assertLifecycleTransitionAllowed(
          cash,
          { accountId: 'ACC-001' },
          'ARCHIVED',
        ),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
      expect(() =>
        lifecycle.assertLifecycleTransitionAllowed(
          cash,
          { accountId: 'ACC-001' },
          'INACTIVE',
        ),
      ).not.toThrow();
    });
  });

  it('changeAccountStatus changes only the status, through Account State', () => {
    const inactive = lifecycle.changeAccountStatus(cash, 'INACTIVE');
    expect(inactive).toEqual({ ...cash, status: 'INACTIVE' });
    expect(Object.isFrozen(inactive)).toBe(true);
    expect(cash.status).toBe('ACTIVE');
  });
});
