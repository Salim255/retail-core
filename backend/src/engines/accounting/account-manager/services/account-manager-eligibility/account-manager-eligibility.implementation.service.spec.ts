import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerEligibilityServiceImpl } from '../../services/account-manager-eligibility/account-manager-eligibility.implementation.service.js';

describe('AccountManagerEligibilityServiceImpl', () => {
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
  const eligibility = new AccountManagerEligibilityServiceImpl(invariants);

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
  const sales = accountState.createAccountState({
    accountId: 'ACC-003',
    code: '4000',
    name: 'Sales Revenue',
    type: 'REVENUE',
  });
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  it.each([
    ['ACTIVE', true],
    ['INACTIVE', false],
    ['ARCHIVED', false],
  ] as const)('a %s account is postable: %s', (status, postable) => {
    const account = withStatus(cash, status);
    expect(eligibility.isAccountPostable(account)).toBe(postable);
    const check = () => eligibility.assertAccountIsPostable(account);
    if (postable) {
      expect(check).not.toThrow();
    } else {
      expect(check).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE),
      );
    }
  });

  it('a balanced EUR 12.10 sale entry still fails on an inactive Sales Revenue', () => {
    const entryAccounts = [cash, withStatus(sales, 'INACTIVE')];
    expect(
      entryAccounts.map((account) => eligibility.isAccountPostable(account)),
    ).toEqual([true, false]);
    expect(() =>
      entryAccounts.forEach((a) => eligibility.assertAccountIsPostable(a)),
    ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE));
  });

  it('rejects an invalid account state with a domain error', () => {
    expect(() =>
      eligibility.isAccountPostable({ ...cash, status: bad('CLOSED') }),
    ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS));
    expect(() => eligibility.assertAccountIsPostable(bad(undefined))).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATE),
    );
  });
});
