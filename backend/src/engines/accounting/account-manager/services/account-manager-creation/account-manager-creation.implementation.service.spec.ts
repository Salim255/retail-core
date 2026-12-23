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
import { AccountManagerCreationServiceImpl } from '../../services/account-manager-creation/account-manager-creation.implementation.service.js';

describe('AccountManagerCreationServiceImpl', () => {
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
  const creation = new AccountManagerCreationServiceImpl(
    invariants,
    accountState,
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
  const bank = accountState.createAccountState({
    accountId: 'ACC-002',
    code: '1100',
    name: 'Bank',
    type: 'ASSET',
  });
  const sales = accountState.createAccountState({
    accountId: 'ACC-003',
    code: '4000',
    name: 'Sales Revenue',
    type: 'REVENUE',
  });
  /** ACC-001 Cash 1000, ACC-002 Bank 1100, ACC-003 Sales Revenue 4000. */
  const chart: readonly AccountState[] = Object.freeze([cash, bank, sales]);
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  const cardClearing = Object.freeze({
    accountId: 'ACC-004',
    code: '1200',
    name: 'Card Clearing',
    type: 'ASSET' as const,
  });

  it('creates Cash in an empty chart: EUR, ACTIVE', () => {
    expect(
      creation.createAccount(
        {
          accountId: 'ACC-001',
          code: '1000',
          name: 'Cash',
          description: 'Physical cash held by the business',
          type: 'ASSET',
        },
        [],
      ),
    ).toEqual({
      accountId: 'ACC-001',
      code: '1000',
      name: 'Cash',
      description: 'Physical cash held by the business',
      type: 'ASSET',
      currency: 'EUR',
      status: 'ACTIVE',
    });
  });

  it('creates Card Clearing with unique identifiers; the chart is unchanged', () => {
    const accounts = [...chart];
    const created = creation.createAccount(cardClearing, accounts);
    expect(created).toMatchObject({
      ...cardClearing,
      description: '',
      status: 'ACTIVE',
    });
    expect(Object.isFrozen(created)).toBe(true);
    expect(accounts).toEqual(chart);
  });

  it('preserves leading zeros in the code', () => {
    expect(
      creation.createAccount({ ...cardClearing, code: '0010' }, chart).code,
    ).toBe('0010');
  });

  it('accepts a name already used, with different identifiers', () => {
    expect(
      creation.createAccount({ ...cardClearing, name: 'Cash' }, chart).name,
    ).toBe('Cash');
  });

  it('treats "0010" and "10" as distinct codes', () => {
    const ten = creation.createAccount({ ...cardClearing, code: '10' }, []);
    expect(() =>
      creation.createAccount(
        { ...cardClearing, accountId: 'ACC-005', code: '0010' },
        [ten],
      ),
    ).not.toThrow();
  });

  describe('rejections', () => {
    it.each(['ACTIVE', 'INACTIVE', 'ARCHIVED'] as const)(
      'a duplicate id held by a %s account',
      (status) => {
        expect(() =>
          creation.createAccount({ ...cardClearing, accountId: 'ACC-002' }, [
            cash,
            withStatus(bank, status),
          ]),
        ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID));
      },
    );
    it('a duplicate code, even of an archived account', () => {
      expect(() =>
        creation.createAccount({ ...cardClearing, code: '1000' }, chart),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
      expect(() =>
        creation.createAccount({ ...cardClearing, code: '1100' }, [
          withStatus(bank, 'ARCHIVED'),
        ]),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
    });
    it('an empty name (AM-04)', () => {
      expect(() =>
        creation.createAccount({ ...cardClearing, name: ' ' }, chart),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_NAME));
    });
    it('an invalid classification (AM-05)', () => {
      expect(() =>
        creation.createAccount({ ...cardClearing, type: bad('INCOME') }, chart),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE));
    });
    it('an invalid code format', () => {
      expect(() =>
        creation.createAccount({ ...cardClearing, code: 'ABC' }, chart),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE));
    });
    it.each<[string, unknown]>([
      ['an initial balance', { balance: 1000 }],
      ['a chosen status', { status: 'ACTIVE' }],
      ['a chosen currency', { currency: 'EUR' }],
    ])('%s (AM-09)', (_label, extra) => {
      expect(() =>
        creation.createAccount(
          bad({ ...cardClearing, ...(extra as object) }),
          chart,
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY));
    });
    it('a missing command (AM-01)', () => {
      expect(() => creation.createAccount(bad(null), chart)).toThrow(
        errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND),
      );
    });
    it('an inconsistent chart of accounts', () => {
      expect(() =>
        creation.createAccount(cardClearing, [cash, { ...bank, code: '1000' }]),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION,
        ),
      );
      expect(() =>
        creation.createAccount(cardClearing, bad(undefined)),
      ).toThrow(errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COLLECTION));
    });
  });
});
