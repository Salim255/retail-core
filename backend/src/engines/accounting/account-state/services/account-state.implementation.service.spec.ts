import { AccountStateErrorCode } from '../types/account-state-error-code.enum.js';
import { AccountState } from '../types/account-state.type.js';
import { AccountType } from '../types/account-type.type.js';
import { AccountStatus } from '../types/account-status.type.js';
import { CreateAccountStateInput } from '../types/create-account-state-input.type.js';
import { AccountStateInvariantsServiceImpl } from '../services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateBalanceSideServiceImpl } from '../services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateServiceImpl } from '../services/account-state.implementation.service.js';

describe('AccountStateServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();
  const creation = new AccountStateCreationServiceImpl(invariants);
  const identity = new AccountStateIdentityServiceImpl(invariants);
  const balanceSide = new AccountStateBalanceSideServiceImpl(invariants);
  const accountState = new AccountStateServiceImpl(
    invariants,
    creation,
    identity,
    balanceSide,
  );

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
  const cashInput: CreateAccountStateInput = Object.freeze({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: 'Physical cash held by the business',
    type: 'ASSET' as const,
  });

  it('delegates each operation', () => {
    const created = accountState.createAccountState(cashInput);
    expect(() => accountState.validateAccountState(created)).not.toThrow();
    expect(accountState.getAccountIdentity(created)).toBe('ACC-001');
    expect(accountState.getNormalBalanceSide(created)).toBe('DEBIT');
  });

  it('exposes the single-field rules for other components', () => {
    expect(() => accountState.validateAccountId('ACC-001')).not.toThrow();
    expect(() => accountState.validateAccountId(' ')).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID),
    );
    expect(() => accountState.validateAccountCode('0010')).not.toThrow();
    expect(() => accountState.validateAccountCode('10a')).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE),
    );
    expect(() => accountState.validateAccountType('EXPENSE')).not.toThrow();
    expect(() => accountState.validateAccountType(bad('INCOME'))).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE),
    );
    expect(() => accountState.validateAccountStatus('INACTIVE')).not.toThrow();
    expect(() => accountState.validateAccountStatus(bad('CLOSED'))).toThrow(
      errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS),
    );
  });

  it('builds the Cash and Sales Revenue accounts for a EUR 12.10 sale', () => {
    const sales = accountState.createAccountState({
      accountId: 'ACC-002',
      code: '4000',
      name: 'Sales Revenue',
      type: 'REVENUE',
    });
    expect(sales).toMatchObject({
      currency: 'EUR',
      status: 'ACTIVE',
      description: '',
    });
    expect(
      accountState.getNormalBalanceSide(
        accountState.createAccountState(cashInput),
      ),
    ).toBe('DEBIT');
    expect(accountState.getNormalBalanceSide(sales)).toBe('CREDIT');
  });

  describe('recommended experiments', () => {
    it.each<[string, Partial<AccountState>, AccountStateErrorCode | null]>([
      ['a valid Cash account', {}, null],
      [
        'no account identity',
        { accountId: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      ['code ABC', { code: 'ABC' }, AccountStateErrorCode.INVALID_ACCOUNT_CODE],
      ['code 0010', { code: '0010' }, null],
      [
        'no account name',
        { name: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_NAME,
      ],
      ['an empty description', { description: '' }, null],
      [
        'currency USD',
        { currency: 'USD' },
        AccountStateErrorCode.UNSUPPORTED_CURRENCY,
      ],
      [
        'an unknown type',
        { type: bad('INCOME') },
        AccountStateErrorCode.INVALID_ACCOUNT_TYPE,
      ],
      [
        'an unknown status',
        { status: bad('CLOSED') },
        AccountStateErrorCode.INVALID_ACCOUNT_STATUS,
      ],
      ['an archived account', { status: 'ARCHIVED' }, null],
    ])('%s', (_label, changes, code) => {
      const check = () =>
        accountState.validateAccountState(accountWith(changes));
      if (code === null) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(errorWith(code));
      }
    });

    it('code 0010 keeps its leading zeros', () => {
      expect(
        accountState.createAccountState({ ...cashInput, code: '0010' }).code,
      ).toBe('0010');
    });
  });
});
