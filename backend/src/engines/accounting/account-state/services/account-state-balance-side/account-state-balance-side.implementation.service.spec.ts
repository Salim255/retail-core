import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { AccountState } from '../../types/account-state.type.js';
import { AccountType } from '../../types/account-type.type.js';
import { AccountStatus } from '../../types/account-status.type.js';
import { AccountStateInvariantsServiceImpl } from '../../services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateBalanceSideServiceImpl } from '../../services/account-state-balance-side/account-state-balance-side.implementation.service.js';

describe('AccountStateBalanceSideServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();
  const balanceSide = new AccountStateBalanceSideServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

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

  it.each([
    ['ASSET', 'DEBIT'],
    ['EXPENSE', 'DEBIT'],
    ['LIABILITY', 'CREDIT'],
    ['EQUITY', 'CREDIT'],
    ['REVENUE', 'CREDIT'],
  ] as const)('%s is %s-normal', (type, side) => {
    expect(balanceSide.getNormalBalanceSide(accountWith({ type }))).toBe(side);
  });

  it('follows the type whatever the status', () => {
    expect(
      balanceSide.getNormalBalanceSide(
        accountWith({ type: 'REVENUE', status: 'ARCHIVED' }),
      ),
    ).toBe('CREDIT');
  });

  it('rejects an invalid state with a domain error', () => {
    expect(() =>
      balanceSide.getNormalBalanceSide(accountWith({ type: bad('INCOME') })),
    ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE));
  });
});
