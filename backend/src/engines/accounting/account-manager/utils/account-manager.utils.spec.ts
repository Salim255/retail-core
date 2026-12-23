import {
  hasAccountInformation,
  hasDuplicateValues,
  hasOnlyFields,
  isNonBlankString,
  isObject,
  selectAccounts,
  toAccountInformationChanges,
} from './account-manager.utils.js';
import { AccountState } from '../../account-state/types/account-state.type.js';

describe('account manager utils', () => {
  it('isObject', () => {
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isObject(null)).toBe(false);
  });

  it('hasOnlyFields', () => {
    expect(hasOnlyFields({ a: 1 }, ['a', 'b'])).toBe(true);
    expect(hasOnlyFields({ c: 1 }, ['a'])).toBe(false);
  });

  it('isNonBlankString', () => {
    expect(isNonBlankString('EUR')).toBe(true);
    expect(isNonBlankString(' ')).toBe(false);
  });

  it('hasDuplicateValues is exact and case-sensitive', () => {
    expect(hasDuplicateValues(['1000', '1000'])).toBe(true);
    expect(hasDuplicateValues(['ACC-001', 'acc-001', '0010', '10'])).toBe(
      false,
    );
  });

  it('hasAccountInformation treats undefined as omitted', () => {
    expect(hasAccountInformation({ accountId: 'A', description: '' })).toBe(
      true,
    );
    expect(hasAccountInformation({ accountId: 'A', name: undefined })).toBe(
      false,
    );
  });

  it('toAccountInformationChanges keeps only descriptive fields', () => {
    expect(
      toAccountInformationChanges({ accountId: 'A', name: 'Till' }),
    ).toEqual({
      name: 'Till',
      description: undefined,
    });
  });

  it('selectAccounts returns a frozen list', () => {
    const accounts = [
      { accountId: 'A' },
      { accountId: 'B' },
    ] as unknown as AccountState[];
    const selected = selectAccounts(
      accounts,
      (account) => account.accountId === 'B',
    );
    expect(selected).toEqual([{ accountId: 'B' }]);
    expect(Object.isFrozen(selected)).toBe(true);
  });
});
