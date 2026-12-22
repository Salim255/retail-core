import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { AccountState } from '../../types/account-state.type.js';
import { AccountType } from '../../types/account-type.type.js';
import { AccountStatus } from '../../types/account-status.type.js';
import { AccountStateInvariantsServiceImpl } from '../../services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../services/account-state-transition/account-state-transition.implementation.service.js';

describe('AccountStateIdentityServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();
  const identity = new AccountStateIdentityServiceImpl(invariants);
  const transition = new AccountStateTransitionServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });

  /** ACC-001 Cash (1000), ASSET, EUR, ACTIVE, unless changed. */
  const accountWith = (changes: Partial<AccountState> = {}): AccountState =>
    Object.freeze({
      accountId: 'ACC-001',
      code: '1000',
      name: 'Cash',
      description: 'Physical cash held by the business',
      type: 'ASSET' as AccountType,
      currency: 'EUR',
      status: 'ACTIVE' as AccountStatus,
      ...changes,
    });
  const cash = accountWith();

  it('returns the permanent account id', () => {
    expect(identity.getAccountIdentity(cash)).toBe('ACC-001');
  });

  it('is the same after a rename', () => {
    const renamed = transition.transitionAccountState(cash, {
      name: 'Store Cash',
    });
    expect(identity.getAccountIdentity(renamed)).toBe('ACC-001');
  });

  it('works for an archived account', () => {
    expect(
      identity.getAccountIdentity(accountWith({ status: 'ARCHIVED' })),
    ).toBe('ACC-001');
  });

  it('rejects an invalid state with a domain error', () => {
    expect(() =>
      identity.getAccountIdentity(accountWith({ code: 'ABC' })),
    ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE));
  });
});
