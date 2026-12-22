import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidTransferError } from '../../errors/inventory-transfer.errors.js';
import { TransferErrorCode } from '../../types/transfer-error-code.enum.js';
import { TransferRequest } from '../../types/transfer-request.type.js';
import { TransferInvariantsServiceImpl } from './transfer-invariants.implementation.service.js';

describe('TransferInvariantsServiceImpl', () => {
  const invariants = new TransferInvariantsServiceImpl();
  const errorWith = (code: TransferErrorCode) =>
    expect.objectContaining({ name: InvalidTransferError.name, code });
  const request = (value: unknown) => () =>
    invariants.validateTransferRequest(value as TransferRequest);
  const stateAt = (locationId: string, productId = 'LAPTOP'): StockState => ({
    productId,
    locationId,
    physicalQuantity: 10,
    reservedQuantity: 0,
  });

  describe('validateTransferRequest', () => {
    it('accepts a valid request', () => {
      expect(request({ transferId: 'T-1', quantity: 5 })).not.toThrow();
    });

    it.each([null, undefined, 'request', 5])('rejects request %j', (value) => {
      expect(request(value)).toThrow(
        errorWith(TransferErrorCode.INVALID_REQUEST),
      );
    });

    it.each(['', '   ', undefined, 7])(
      'rejects transfer id %j',
      (transferId) => {
        expect(request({ transferId, quantity: 5 })).toThrow(
          errorWith(TransferErrorCode.INVALID_TRANSFER_ID),
        );
      },
    );

    it.each([
      0,
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.MAX_SAFE_INTEGER + 1,
      '5',
    ])('rejects quantity %s', (quantity) => {
      expect(request({ transferId: 'T-1', quantity })).toThrow(
        errorWith(TransferErrorCode.INVALID_QUANTITY),
      );
    });

    it('checks the transfer id before the quantity', () => {
      expect(request({ transferId: '', quantity: 0 })).toThrow(
        errorWith(TransferErrorCode.INVALID_TRANSFER_ID),
      );
    });
  });

  describe('validateTransferRoute', () => {
    it('accepts the same product at two locations', () => {
      expect(() =>
        invariants.validateTransferRoute(stateAt('WH-1'), stateAt('STORE-1')),
      ).not.toThrow();
    });

    it('rejects different products', () => {
      expect(() =>
        invariants.validateTransferRoute(
          stateAt('WH-1'),
          stateAt('STORE-1', 'PHONE'),
        ),
      ).toThrow(errorWith(TransferErrorCode.PRODUCT_MISMATCH));
    });

    it('rejects the same location', () => {
      expect(() =>
        invariants.validateTransferRoute(stateAt('WH-1'), stateAt('WH-1')),
      ).toThrow(errorWith(TransferErrorCode.SAME_LOCATION));
    });

    it('checks the product before the location', () => {
      expect(() =>
        invariants.validateTransferRoute(
          stateAt('WH-1'),
          stateAt('WH-1', 'PHONE'),
        ),
      ).toThrow(errorWith(TransferErrorCode.PRODUCT_MISMATCH));
    });
  });
});
