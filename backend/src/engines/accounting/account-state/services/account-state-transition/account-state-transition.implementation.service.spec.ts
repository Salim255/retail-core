import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { AccountState } from '../../types/account-state.type.js';
import { AccountType } from '../../types/account-type.type.js';
import { AccountStatus } from '../../types/account-status.type.js';
import { AccountStateInvariantsServiceImpl } from '../../services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../services/account-state-transition/account-state-transition.implementation.service.js';

describe('AccountStateTransitionServiceImpl', () => {
  const invariants = new AccountStateInvariantsServiceImpl();
  const transition = new AccountStateTransitionServiceImpl(invariants);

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

  it('renames Cash to Store Cash; nothing else changes', () => {
    expect(
      transition.transitionAccountState(cash, { name: 'Store Cash' }),
    ).toEqual({
      ...cash,
      name: 'Store Cash',
    });
  });

  it('updates the description, even to empty', () => {
    expect(
      transition.transitionAccountState(cash, { description: 'Till cash' })
        .description,
    ).toBe('Till cash');
    expect(
      transition.transitionAccountState(cash, { description: '' }).description,
    ).toBe('');
  });

  it.each([
    ['ACTIVE', 'INACTIVE'],
    ['INACTIVE', 'ACTIVE'],
    ['ACTIVE', 'ARCHIVED'],
    ['INACTIVE', 'ARCHIVED'],
  ] as const)('changes the status %s -> %s', (from, to) => {
    expect(
      transition.transitionAccountState(accountWith({ status: from }), {
        status: to,
      }).status,
    ).toBe(to);
  });

  it('keeps omitted fields; {} returns an equal state', () => {
    expect(transition.transitionAccountState(cash, {})).toEqual(cash);
    expect(
      transition.transitionAccountState(cash, { name: undefined }),
    ).toEqual(cash);
  });

  it('returns a new frozen state and never modifies the original', () => {
    const next = transition.transitionAccountState(cash, {
      name: 'Store Cash',
    });
    expect(next).not.toBe(cash);
    expect(Object.isFrozen(next)).toBe(true);
    expect(cash.name).toBe('Cash');
  });

  describe('rejections', () => {
    it.each<[string, unknown, AccountStateErrorCode]>([
      [
        'the identity',
        { accountId: 'ACC-999' },
        AccountStateErrorCode.ACCOUNT_ID_CHANGE_NOT_ALLOWED,
      ],
      [
        'the code',
        { code: '1001' },
        AccountStateErrorCode.ACCOUNT_CODE_CHANGE_NOT_ALLOWED,
      ],
      [
        'the type',
        { type: 'REVENUE' },
        AccountStateErrorCode.ACCOUNT_TYPE_CHANGE_NOT_ALLOWED,
      ],
      [
        'the currency',
        { currency: 'USD' },
        AccountStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED,
      ],
      [
        'the type, even to its current value',
        { type: 'ASSET' },
        AccountStateErrorCode.ACCOUNT_TYPE_CHANGE_NOT_ALLOWED,
      ],
    ])('changing %s', (_label, changes, code) => {
      expect(() =>
        transition.transitionAccountState(cash, bad(changes)),
      ).toThrow(errorWith(code));
    });
    it('a name changed to empty or whitespace', () => {
      for (const name of ['', '   ']) {
        expect(() => transition.transitionAccountState(cash, { name })).toThrow(
          errorWith(AccountStateErrorCode.INVALID_ACCOUNT_NAME),
        );
      }
    });
    it('an explicit null is validated, not ignored', () => {
      expect(() =>
        transition.transitionAccountState(cash, { description: bad(null) }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION));
    });
    it('an unknown status', () => {
      expect(() =>
        transition.transitionAccountState(cash, { status: bad('CLOSED') }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS));
    });
    it('an unexpected property, such as a balance', () => {
      expect(() =>
        transition.transitionAccountState(cash, bad({ balance: 812.1 })),
      ).toThrow(errorWith(AccountStateErrorCode.UNEXPECTED_CHANGE_PROPERTY));
    });
    it('changes that are not an object', () => {
      expect(() => transition.transitionAccountState(cash, bad(null))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CHANGES),
      );
    });
    it.each([{ name: 'Old Cash' }, { status: 'ACTIVE' as const }, {}])(
      'any transition of an archived account: %j',
      (changes) => {
        expect(() =>
          transition.transitionAccountState(
            accountWith({ status: 'ARCHIVED' }),
            changes,
          ),
        ).toThrow(
          errorWith(AccountStateErrorCode.ARCHIVED_ACCOUNT_CHANGE_NOT_ALLOWED),
        );
      },
    );
    it('an invalid current state', () => {
      expect(() =>
        transition.transitionAccountState(accountWith({ currency: 'USD' }), {
          name: 'Store Cash',
        }),
      ).toThrow(errorWith(AccountStateErrorCode.UNSUPPORTED_CURRENCY));
    });
    it('checks permanent fields before the archived status', () => {
      expect(() =>
        transition.transitionAccountState(
          accountWith({ status: 'ARCHIVED' }),
          bad({ code: '2000' }),
        ),
      ).toThrow(
        errorWith(AccountStateErrorCode.ACCOUNT_CODE_CHANGE_NOT_ALLOWED),
      );
    });
  });
});
