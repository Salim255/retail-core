import { AccountState } from '../types/account-state.type.js';
import {
  applyAccountStateChanges,
  isAccountCode,
  isAccountStatus,
  isAccountType,
  isChangeableAccountField,
  isCreateAccountInputField,
  isNonBlankString,
  isSupportedAccountCurrency,
} from './account-state.utils.js';

describe('account state utils', () => {
  const cash: AccountState = Object.freeze({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: '',
    type: 'ASSET' as const,
    currency: 'EUR',
    status: 'ACTIVE' as const,
  });

  it('isNonBlankString', () => {
    expect(isNonBlankString('ACC-001')).toBe(true);
    expect(isNonBlankString(' ')).toBe(false);
    expect(isNonBlankString(1)).toBe(false);
  });

  it('isAccountCode', () => {
    expect(isAccountCode('0010')).toBe(true);
    expect(isAccountCode('')).toBe(false);
    expect(isAccountCode('-1')).toBe(false);
    expect(isAccountCode(1000)).toBe(false);
  });

  it('isAccountType, isAccountStatus, isSupportedAccountCurrency', () => {
    expect(isAccountType('EQUITY')).toBe(true);
    expect(isAccountType('INCOME')).toBe(false);
    expect(isAccountStatus('INACTIVE')).toBe(true);
    expect(isAccountStatus('CLOSED')).toBe(false);
    expect(isSupportedAccountCurrency('EUR')).toBe(true);
    expect(isSupportedAccountCurrency('USD')).toBe(false);
  });

  it('isCreateAccountInputField and isChangeableAccountField', () => {
    expect(isCreateAccountInputField('description')).toBe(true);
    expect(isCreateAccountInputField('status')).toBe(false);
    expect(isChangeableAccountField('status')).toBe(true);
    expect(isChangeableAccountField('code')).toBe(false);
  });

  it('applyAccountStateChanges keeps omitted fields and carries null', () => {
    expect(applyAccountStateChanges(cash, { name: 'Store Cash' })).toEqual({
      ...cash,
      name: 'Store Cash',
    });
    expect(applyAccountStateChanges(cash, {})).toEqual(cash);
    expect(
      applyAccountStateChanges(cash, { description: null as never })
        .description,
    ).toBeNull();
    expect(cash.name).toBe('Cash');
  });
});
