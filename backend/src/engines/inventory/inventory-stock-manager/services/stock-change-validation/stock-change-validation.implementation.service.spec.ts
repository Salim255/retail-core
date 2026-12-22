import { InvalidStockChangeError } from '../../errors/inventory-stock-manager.errors.js';
import { StockChangeErrorCode } from '../../types/stock-change-error-code.enum.js';
import { StockChangeReason } from '../../types/stock-change-reason.enum.js';
import { StockChangeType } from '../../types/stock-change-type.enum.js';
import { StockCountRequest } from '../../types/stock-count-request.type.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';
import { StockChangeValidationServiceImpl } from './stock-change-validation.implementation.service.js';

describe('StockChangeValidationServiceImpl', () => {
  const validation = new StockChangeValidationServiceImpl();
  const { INCOMING, OUTGOING } = StockChangeType;

  const movement =
    (request: unknown, type: typeof INCOMING | typeof OUTGOING) => () =>
      validation.validateStockMovementRequest(
        request as StockMovementRequest,
        type,
      );
  const count = (request: unknown) => () =>
    validation.validateStockCountRequest(request as StockCountRequest);
  const errorWith = (code: StockChangeErrorCode) =>
    expect.objectContaining({ name: InvalidStockChangeError.name, code });

  describe('reasons', () => {
    it.each([
      [INCOMING, StockChangeReason.PURCHASE_RECEIPT],
      [INCOMING, StockChangeReason.CUSTOMER_RETURN],
      [OUTGOING, StockChangeReason.SALE],
      [OUTGOING, StockChangeReason.DAMAGE],
      [OUTGOING, StockChangeReason.LOSS],
    ] as const)('accepts %s with %s', (type, reason) => {
      expect(movement({ quantity: 1, reason }, type)).not.toThrow();
    });

    it.each([
      [INCOMING, StockChangeReason.SALE],
      [INCOMING, StockChangeReason.INVENTORY_COUNT],
      [OUTGOING, StockChangeReason.PURCHASE_RECEIPT],
      [OUTGOING, StockChangeReason.INVENTORY_COUNT],
      [INCOMING, 'UNKNOWN'],
      [OUTGOING, undefined],
    ] as const)('rejects %s with %s', (type, reason) => {
      expect(movement({ quantity: 1, reason }, type)).toThrow(
        errorWith(StockChangeErrorCode.REASON_NOT_ALLOWED),
      );
    });

    it('accepts only INVENTORY_COUNT for counts', () => {
      expect(
        count({
          countedQuantity: 1,
          reason: StockChangeReason.INVENTORY_COUNT,
        }),
      ).not.toThrow();
      expect(
        count({ countedQuantity: 1, reason: StockChangeReason.SALE }),
      ).toThrow(errorWith(StockChangeErrorCode.REASON_NOT_ALLOWED));
    });
  });

  describe('check order: request is an object -> quantity -> reason', () => {
    it('reports the quantity before the reason when both are invalid', () => {
      expect(movement({ quantity: 0, reason: 'UNKNOWN' }, INCOMING)).toThrow(
        errorWith(StockChangeErrorCode.INVALID_QUANTITY),
      );
      expect(count({ countedQuantity: -1, reason: 'UNKNOWN' })).toThrow(
        errorWith(StockChangeErrorCode.INVALID_COUNTED_QUANTITY),
      );
    });
  });

  describe('requests', () => {
    it.each([null, undefined, 'request', 5])(
      'rejects request %j',
      (request) => {
        expect(movement(request, INCOMING)).toThrow(
          errorWith(StockChangeErrorCode.INVALID_REQUEST),
        );
        expect(count(request)).toThrow(
          errorWith(StockChangeErrorCode.INVALID_REQUEST),
        );
      },
    );
  });

  describe('quantities', () => {
    const reason = StockChangeReason.PURCHASE_RECEIPT;

    it.each([
      ['zero', 0],
      ['negative', -1],
      ['fractional', 1.5],
      ['NaN', Number.NaN],
      ['infinite', Number.POSITIVE_INFINITY],
      ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
      ['non-number', '5'],
    ])('rejects a %s moved quantity', (_, quantity) => {
      expect(movement({ quantity, reason }, INCOMING)).toThrow(
        errorWith(StockChangeErrorCode.INVALID_QUANTITY),
      );
    });

    it('accepts zero as a counted quantity', () => {
      expect(
        count({
          countedQuantity: 0,
          reason: StockChangeReason.INVENTORY_COUNT,
        }),
      ).not.toThrow();
    });

    it.each([
      ['negative', -1],
      ['fractional', 1.5],
      ['NaN', Number.NaN],
      ['infinite', Number.POSITIVE_INFINITY],
      ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
    ])('rejects a %s counted quantity', (_, countedQuantity) => {
      expect(
        count({ countedQuantity, reason: StockChangeReason.INVENTORY_COUNT }),
      ).toThrow(errorWith(StockChangeErrorCode.INVALID_COUNTED_QUANTITY));
    });
  });
});
