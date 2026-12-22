import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';
import { AccountStateInvariantsServiceImpl } from '../../services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../services/account-state-creation/account-state-creation.implementation.service.js';

describe('AccountStateCreationServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();
  const creation = new AccountStateCreationServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const cashInput: CreateAccountStateInput = Object.freeze({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: 'Physical cash held by the business',
    type: 'ASSET' as const,
  });

  it('creates the Cash account: EUR, ACTIVE', () => {
    expect(creation.createAccountState(cashInput)).toEqual({
      accountId: 'ACC-001',
      code: '1000',
      name: 'Cash',
      description: 'Physical cash held by the business',
      type: 'ASSET',
      currency: 'EUR',
      status: 'ACTIVE',
    });
  });

  it.each(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const)(
    'creates a %s account',
    (type) => {
      expect(creation.createAccountState({ ...cashInput, type }).type).toBe(
        type,
      );
    },
  );

  it('defaults an omitted description to an empty string', () => {
    const { description: _description, ...withoutDescription } = cashInput;
    expect(creation.createAccountState(withoutDescription).description).toBe(
      '',
    );
  });

  it('accepts an empty description', () => {
    expect(
      creation.createAccountState({ ...cashInput, description: '' })
        .description,
    ).toBe('');
  });

  it('preserves leading zeros in the code', () => {
    expect(
      creation.createAccountState({ ...cashInput, code: '0010' }).code,
    ).toBe('0010');
  });

  it('returns a frozen state and leaves the input unchanged', () => {
    const input = { ...cashInput };
    const state = creation.createAccountState(input);
    expect(Object.isFrozen(state)).toBe(true);
    expect(input).toEqual(cashInput);
    expect(Object.isFrozen(input)).toBe(false);
  });

  it('is deterministic', () => {
    expect(creation.createAccountState(cashInput)).toEqual(
      creation.createAccountState(cashInput),
    );
  });

  describe('rejections', () => {
    it.each<[string, Partial<CreateAccountStateInput>, AccountStateErrorCode]>([
      [
        'an empty id',
        { accountId: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      [
        'a whitespace id',
        { accountId: '  ' },
        AccountStateErrorCode.INVALID_ACCOUNT_ID,
      ],
      [
        'an empty code',
        { code: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_CODE,
      ],
      [
        'a negative code',
        { code: '-1000' },
        AccountStateErrorCode.INVALID_ACCOUNT_CODE,
      ],
      [
        'an alphabetical code',
        { code: 'ABC' },
        AccountStateErrorCode.INVALID_ACCOUNT_CODE,
      ],
      [
        'a code with whitespace',
        { code: '10 00' },
        AccountStateErrorCode.INVALID_ACCOUNT_CODE,
      ],
      [
        'an empty name',
        { name: '' },
        AccountStateErrorCode.INVALID_ACCOUNT_NAME,
      ],
      [
        'a non-string description',
        { description: bad(5) },
        AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION,
      ],
      [
        'an invalid type',
        { type: bad('INCOME') },
        AccountStateErrorCode.INVALID_ACCOUNT_TYPE,
      ],
      [
        'a missing type',
        { type: bad(undefined) },
        AccountStateErrorCode.INVALID_ACCOUNT_TYPE,
      ],
    ])('%s', (_label, changes, code) => {
      expect(() =>
        creation.createAccountState({ ...cashInput, ...changes }),
      ).toThrow(errorWith(code));
    });
    it('a supplied currency, even EUR', () => {
      for (const currency of ['USD', 'EUR']) {
        expect(() =>
          creation.createAccountState(bad({ ...cashInput, currency })),
        ).toThrow(
          errorWith(AccountStateErrorCode.INITIAL_CURRENCY_NOT_ALLOWED),
        );
      }
    });
    it('a supplied status, even ACTIVE', () => {
      for (const status of ['ARCHIVED', 'ACTIVE']) {
        expect(() =>
          creation.createAccountState(bad({ ...cashInput, status })),
        ).toThrow(errorWith(AccountStateErrorCode.INITIAL_STATUS_NOT_ALLOWED));
      }
    });
    it('a stored balance or any other property', () => {
      expect(() =>
        creation.createAccountState(bad({ ...cashInput, balance: 0 })),
      ).toThrow(errorWith(AccountStateErrorCode.UNEXPECTED_INPUT_PROPERTY));
      expect(() =>
        creation.createAccountState(
          bad({ ...cashInput, normalSide: 'CREDIT' }),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.UNEXPECTED_INPUT_PROPERTY));
    });
    it('a missing input', () => {
      expect(() => creation.createAccountState(bad(null))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_INPUT),
      );
    });
  });
});
