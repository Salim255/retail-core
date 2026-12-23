import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerLifecyclePolicyServiceImpl } from '../../services/account-manager-lifecycle-policy/account-manager-lifecycle-policy.implementation.service.js';

describe('AccountManagerLifecyclePolicyServiceImpl', () => {
  // Account State, real services
  const stateInvariants = new AccountStateInvariantsServiceImpl();
  const accountState = new AccountStateServiceImpl(
    stateInvariants,
    new AccountStateCreationServiceImpl(stateInvariants),
    new AccountStateIdentityServiceImpl(stateInvariants),
    new AccountStateBalanceSideServiceImpl(stateInvariants),
  );
  // Account Manager, real services
  const invariants = new AccountManagerInvariantsServiceImpl(accountState);
  const lifecyclePolicy = new AccountManagerLifecyclePolicyServiceImpl(
    invariants,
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
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  it.each([
    ['ACTIVE', 'ACTIVE', false],
    ['ACTIVE', 'INACTIVE', true],
    ['ACTIVE', 'ARCHIVED', false],
    ['INACTIVE', 'ACTIVE', true],
    ['INACTIVE', 'INACTIVE', false],
    ['INACTIVE', 'ARCHIVED', true],
    ['ARCHIVED', 'ACTIVE', false],
    ['ARCHIVED', 'INACTIVE', false],
    ['ARCHIVED', 'ARCHIVED', false],
  ] as const)('canTransitionTo %s -> %s: %s', (from, to, allowed) => {
    expect(lifecyclePolicy.canTransitionTo(withStatus(cash, from), to)).toBe(
      allowed,
    );
  });

  it('rejects an unknown target status', () => {
    expect(() => lifecyclePolicy.canTransitionTo(cash, bad('CLOSED'))).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS),
    );
  });

  it('rejects an invalid current account', () => {
    expect(() =>
      lifecyclePolicy.canTransitionTo({ ...cash, name: '' }, 'INACTIVE'),
    ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_NAME));
  });
});
