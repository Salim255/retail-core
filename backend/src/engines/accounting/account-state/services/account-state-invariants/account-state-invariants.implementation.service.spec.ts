import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { AccountState } from '../../types/account-state.type.js';
import { AccountType } from '../../types/account-type.type.js';
import { AccountStatus } from '../../types/account-status.type.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';
import { AccountStateInvariantsServiceImpl } from '../../services/account-state-invariants/account-state-invariants.implementation.service.js';

describe('AccountStateInvariantsServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();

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
  const cash = accountWith();
  const cashInput: CreateAccountStateInput = Object.freeze({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: 'Physical cash held by the business',
    type: 'ASSET' as const,
  });

  describe('validateAccountState', () => {
    it('accepts a valid Cash account', () => {
      expect(() => invariants.validateAccountState(cash)).not.toThrow();
    });
    it.each(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const)(
      'accepts a %s account',
      (type) => {
        expect(() =>
          invariants.validateAccountState(accountWith({ type })),
        ).not.toThrow();
      },
    );
    it.each(['ACTIVE', 'INACTIVE', 'ARCHIVED'] as const)(
      'accepts a %s account: validity is not posting eligibility',
      (status) => {
        expect(() =>
          invariants.validateAccountState(accountWith({ status })),
        ).not.toThrow();
      },
    );
    it.each([null, undefined, 'ACC-001', 42])(
      'rejects %s as a state',
      (value) => {
        expect(() => invariants.validateAccountState(bad(value))).toThrow(
          errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATE),
        );
      },
    );
    it.each<[string, Partial<AccountState>, AccountStateErrorCode]>([
      [
        'no id',
        { accountId: bad(undefined) },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      [
        'an empty id',
        { accountId: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      [
        'a whitespace id',
        { accountId: '   ' },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      [
        'a numeric code',
        { code: bad(1000) },
        AccountStateErrorCode.INVALID_ACCOUNT_CODE,
      ],
      ['code ABC', { code: 'ABC' }, AccountStateErrorCode.INVALID_ACCOUNT_CODE],
      [
        'an empty name',
        { name: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_NAME,
      ],
      [
        'a whitespace name',
        { name: ' \t' },
        AccountStateErrorCode.INVALID_ACCOUNT_NAME,
      ],
      [
        'a null description',
        { description: bad(null) },
        AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION,
      ],
      [
        'an unknown type',
        { type: bad('INCOME') },
        AccountStateErrorCode.INVALID_ACCOUNT_TYPE,
      ],
      [
        'a lowercase type',
        { type: bad('asset') },
        AccountStateErrorCode.INVALID_ACCOUNT_TYPE,
      ],
      [
        'currency USD',
        { currency: 'USD' },
        AccountStateErrorCode.UNSUPPORTED_CURRENCY,
      ],
      [
        'an unknown status',
        { status: bad('CLOSED') },
        AccountStateErrorCode.INVALID_ACCOUNT_STATUS,
      ],
    ])('rejects %s', (_label, changes, code) => {
      expect(() =>
        invariants.validateAccountState(accountWith(changes)),
      ).toThrow(errorWith(code));
    });
    it('checks id, code, name, description, type, currency, status in order', () => {
      expect(() =>
        invariants.validateAccountState(
          accountWith({ code: 'X', name: '', type: bad('X') }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE));
      expect(() =>
        invariants.validateAccountState(
          accountWith({ currency: 'USD', status: bad('X') }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.UNSUPPORTED_CURRENCY));
    });
    it('never corrects invalid information', () => {
      const padded = accountWith({ code: ' 1000' });
      expect(() => invariants.validateAccountState(padded)).toThrow();
      expect(padded.code).toBe(' 1000');
    });
  });

  describe('account code', () => {
    it.each(['1000', '0010', '0', '40001234'])('accepts %p', (code) => {
      expect(() => invariants.validateAccountCode(code)).not.toThrow();
    });
    it.each([
      '',
      '-1000',
      '+1000',
      '10.00',
      '1 000',
      ' 1000',
      '1000 ',
      'ABC',
      '1O00',
      '١٠٠٠',
      null,
    ])('rejects %p', (code) => {
      expect(() => invariants.validateAccountCode(bad(code))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE),
      );
    });
  });

  describe('individual rules', () => {
    it('validateAccountDescription accepts an empty string', () => {
      expect(() => invariants.validateAccountDescription('')).not.toThrow();
    });
    it('validateAccountType rejects null and undefined', () => {
      for (const value of [null, undefined]) {
        expect(() => invariants.validateAccountType(bad(value))).toThrow(
          errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE),
        );
      }
    });
    it('validateAccountCurrency accepts only EUR', () => {
      expect(() => invariants.validateAccountCurrency('EUR')).not.toThrow();
      expect(() => invariants.validateAccountCurrency('eur')).toThrow(
        errorWith(AccountStateErrorCode.UNSUPPORTED_CURRENCY),
      );
    });
  });

  describe('creation input', () => {
    it('validateCreateAccountInput requires an object', () => {
      expect(() => invariants.validateCreateAccountInput(bad(null))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_INPUT),
      );
      expect(() =>
        invariants.validateCreateAccountInput(cashInput),
      ).not.toThrow();
    });
    it('validateInputHasNoAssignedFields rejects a chosen currency or status', () => {
      expect(() =>
        invariants.validateInputHasNoAssignedFields(
          bad({ ...cashInput, currency: 'EUR' }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.INITIAL_CURRENCY_NOT_ALLOWED));
      expect(() =>
        invariants.validateInputHasNoAssignedFields(
          bad({ ...cashInput, status: 'ACTIVE' }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.INITIAL_STATUS_NOT_ALLOWED));
      expect(() =>
        invariants.validateInputHasNoAssignedFields(cashInput),
      ).not.toThrow();
    });
    it('validateInputHasOnlyKnownProperties rejects anything else', () => {
      expect(() =>
        invariants.validateInputHasOnlyKnownProperties(
          bad({ ...cashInput, balance: 0 }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.UNEXPECTED_INPUT_PROPERTY));
      expect(() =>
        invariants.validateInputHasOnlyKnownProperties(cashInput),
      ).not.toThrow();
    });
  });

  describe('transition', () => {
    it('validateAccountChanges requires an object', () => {
      expect(() => invariants.validateAccountChanges(bad(undefined))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CHANGES),
      );
      expect(() => invariants.validateAccountChanges({})).not.toThrow();
    });
    it.each<[string, AccountStateErrorCode]>([
      ['accountId', AccountStateErrorCode.ACCOUNT_ID_CHANGE_NOT_ALLOWED],
      ['code', AccountStateErrorCode.ACCOUNT_CODE_CHANGE_NOT_ALLOWED],
      ['type', AccountStateErrorCode.ACCOUNT_TYPE_CHANGE_NOT_ALLOWED],
      ['currency', AccountStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED],
    ])('validateChangesKeepPermanentFields rejects %s', (field, code) => {
      expect(() =>
        invariants.validateChangesKeepPermanentFields(
          bad({ [field]: cash[field as keyof AccountState] }),
        ),
      ).toThrow(errorWith(code));
    });
    it('validateChangesHaveOnlyKnownProperties', () => {
      expect(() =>
        invariants.validateChangesHaveOnlyKnownProperties({
          name: 'Store Cash',
          description: '',
          status: 'INACTIVE',
        }),
      ).not.toThrow();
      expect(() =>
        invariants.validateChangesHaveOnlyKnownProperties(
          bad({ balance: 100 }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.UNEXPECTED_CHANGE_PROPERTY));
    });
    it('validateAccountIsNotArchived', () => {
      expect(() =>
        invariants.validateAccountIsNotArchived(
          accountWith({ status: 'ARCHIVED' }),
        ),
      ).toThrow(
        errorWith(AccountStateErrorCode.ARCHIVED_ACCOUNT_CHANGE_NOT_ALLOWED),
      );
      expect(() =>
        invariants.validateAccountIsNotArchived(
          accountWith({ status: 'INACTIVE' }),
        ),
      ).not.toThrow();
    });
  });
});
