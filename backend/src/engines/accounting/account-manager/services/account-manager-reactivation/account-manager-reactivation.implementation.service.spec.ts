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
import { AccountManagerReactivationServiceImpl } from '../../services/account-manager-reactivation/account-manager-reactivation.implementation.service.js';

describe('AccountManagerReactivationServiceImpl', () => {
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
  const reactivation = new AccountManagerReactivationServiceImpl(lifecycle);

  const errorWith = (code: string) => expect.objectContaining({ code });

  const bank = accountState.createAccountState({
    accountId: 'ACC-002',
    code: '1100',
    name: 'Bank',
    type: 'ASSET',
  });
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  it('INACTIVE -> ACTIVE: the same account', () => {
    const inactive = withStatus(bank, 'INACTIVE');
    const active = reactivation.reactivateAccount(inactive, {
      accountId: 'ACC-002',
    });
    expect(active).toEqual(bank);
    expect(Object.isFrozen(active)).toBe(true);
    expect(inactive.status).toBe('INACTIVE');
  });

  it('rejects an ACTIVE account (AM-25)', () => {
    expect(() =>
      reactivation.reactivateAccount(bank, { accountId: 'ACC-002' }),
    ).toThrow(
      errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
    );
  });

  it('never reopens an ARCHIVED account (AM-28)', () => {
    expect(() =>
      reactivation.reactivateAccount(withStatus(bank, 'ARCHIVED'), {
        accountId: 'ACC-002',
      }),
    ).toThrow(
      errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
    );
  });

  it('rejects a command for another account (AM-26)', () => {
    expect(() =>
      reactivation.reactivateAccount(withStatus(bank, 'INACTIVE'), {
        accountId: 'ACC-003',
      }),
    ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
  });
});
