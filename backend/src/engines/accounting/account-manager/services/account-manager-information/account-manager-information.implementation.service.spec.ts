import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../../account-state/services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerInformationServiceImpl } from '../../services/account-manager-information/account-manager-information.implementation.service.js';

describe('AccountManagerInformationServiceImpl', () => {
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
  const information = new AccountManagerInformationServiceImpl(
    invariants,
    accountStateTransition,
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
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });

  it('renames Cash to Main Store Cash; identity and classification stay', () => {
    const renamed = information.updateAccountInformation(cash, {
      accountId: 'ACC-001',
      name: 'Main Store Cash',
    });
    expect(renamed).toEqual({ ...cash, name: 'Main Store Cash' });
    expect(Object.isFrozen(renamed)).toBe(true);
    expect(cash.name).toBe('Cash');
  });

  it('updates the description of an inactive account, even to empty', () => {
    const inactive = withStatus(bank, 'INACTIVE');
    expect(
      information.updateAccountInformation(inactive, {
        accountId: 'ACC-002',
        description: 'Old bank',
      }),
    ).toEqual({ ...inactive, description: 'Old bank' });
    expect(
      information.updateAccountInformation(cash, {
        accountId: 'ACC-001',
        description: '',
      }).description,
    ).toBe('');
  });

  it('keeps omitted properties', () => {
    const renamed = information.updateAccountInformation(cash, {
      accountId: 'ACC-001',
      name: 'Till',
      description: undefined,
    });
    expect(renamed.description).toBe(cash.description);
  });

  it('accepts the same existing information as a no-op', () => {
    expect(
      information.updateAccountInformation(cash, {
        accountId: 'ACC-001',
        name: 'Cash',
      }),
    ).toEqual(cash);
  });

  describe('rejections', () => {
    it('an archived account (AM-13)', () => {
      expect(() =>
        information.updateAccountInformation(withStatus(bank, 'ARCHIVED'), {
          accountId: 'ACC-002',
          name: 'Old Bank',
        }),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ARCHIVED_ACCOUNT_MODIFICATION_NOT_ALLOWED,
        ),
      );
    });
    it.each(['type', 'code', 'currency', 'status'])(
      'changing the %s (AM-18)',
      (field) => {
        expect(() =>
          information.updateAccountInformation(
            cash,
            bad({ accountId: 'ACC-001', [field]: 'X' }),
          ),
        ).toThrow(
          errorWith(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
        );
      },
    );
    it('changing the identity is a mismatch (AM-12)', () => {
      expect(() =>
        information.updateAccountInformation(cash, {
          accountId: 'ACC-999',
          name: 'Cash',
        }),
      ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
    });
    it('an empty update (AM-14)', () => {
      expect(() =>
        information.updateAccountInformation(cash, { accountId: 'ACC-001' }),
      ).toThrow(
        errorWith(AccountManagerErrorCode.EMPTY_ACCOUNT_INFORMATION_UPDATE),
      );
    });
    it('an empty name (AM-15)', () => {
      expect(() =>
        information.updateAccountInformation(cash, {
          accountId: 'ACC-001',
          name: '',
        }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_NAME));
    });
    it('an explicit null description', () => {
      expect(() =>
        information.updateAccountInformation(cash, {
          accountId: 'ACC-001',
          description: bad(null),
        }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION));
    });
    it('an invalid current account (AM-11)', () => {
      expect(() =>
        information.updateAccountInformation(
          { ...cash, currency: 'USD' },
          {
            accountId: 'ACC-001',
            name: 'Till',
          },
        ),
      ).toThrow(errorWith(AccountStateErrorCode.UNSUPPORTED_CURRENCY));
    });
    it('a missing command or a blank command id', () => {
      expect(() =>
        information.updateAccountInformation(cash, bad(null)),
      ).toThrow(errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND));
      expect(() =>
        information.updateAccountInformation(cash, {
          accountId: '',
          name: 'Till',
        }),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID));
    });
  });
});
