import { ProductStateCapabilitiesServiceImpl } from '../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductIdentifierErrorCode } from '../types/product-identifier-error-code.enum.js';
import { ProductIdentifierBarcodeAssignmentServiceImpl } from './product-identifier-barcode-assignment/product-identifier-barcode-assignment.implementation.service.js';
import { ProductIdentifierBarcodeRemovalServiceImpl } from './product-identifier-barcode-removal/product-identifier-barcode-removal.implementation.service.js';
import { ProductIdentifierInvariantsServiceImpl } from './product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { ProductIdentifierLookupServiceImpl } from './product-identifier-lookup/product-identifier-lookup.implementation.service.js';
import { ProductIdentifierManagerServiceImpl } from './product-identifier-manager.implementation.service.js';
import { ProductIdentifierRegistrationServiceImpl } from './product-identifier-registration/product-identifier-registration.implementation.service.js';
import { ProductIdentifierSkuChangeServiceImpl } from './product-identifier-sku-change/product-identifier-sku-change.implementation.service.js';

describe('ProductIdentifierManagerServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const invariants = new ProductIdentifierInvariantsServiceImpl(productState);
  const identifiers = new ProductIdentifierManagerServiceImpl(
    new ProductIdentifierRegistrationServiceImpl(invariants, productState),
    new ProductIdentifierSkuChangeServiceImpl(invariants, transition),
    new ProductIdentifierBarcodeAssignmentServiceImpl(invariants, transition),
    new ProductIdentifierBarcodeRemovalServiceImpl(
      invariants,
      productState,
      transition,
    ),
    new ProductIdentifierLookupServiceImpl(invariants),
  );
  const errorWith = (code: ProductIdentifierErrorCode) =>
    expect.objectContaining({ code });

  it('keeps every product identifiable uniquely across the catalog', () => {
    let catalog: readonly ProductState[] = [];
    /** Stands in for the caller's storage. */
    const save = (changed: ProductState) => {
      catalog = [
        ...catalog.filter((p) => p.productId !== changed.productId),
        changed,
      ];
      return changed;
    };
    const create = (productId: string, sku: string) => {
      const created = productState.createProductState({
        productId,
        sku,
        name: sku,
        sellingPrice: 99.99,
        currency: 'EUR',
      });
      identifiers.validateNewProductIdentifiers(created, catalog);
      return save(created);
    };

    const laptop = create('PRODUCT-1', 'LAPTOP-15');
    create('PRODUCT-2', 'PHONE-X');
    expect(() => create('PRODUCT-3', 'PHONE-X')).toThrow(
      errorWith(ProductIdentifierErrorCode.SKU_ALREADY_IN_USE),
    );

    // Settle the laptop's identifiers while it is still a draft.
    const renamed = save(
      identifiers.changeProductSku(laptop, 'LAPTOP-15-PRO', catalog).state,
    );
    const scannable = save(
      identifiers.assignProductBarcode(renamed, '4006381333931', catalog).state,
    );
    expect(
      identifiers.findProductByIdentifier('BARCODE', '4006381333931', catalog),
    ).toEqual(scannable);

    // The phone cannot take the laptop's barcode...
    const phone = identifiers.findProductByIdentifier(
      'SKU',
      'PHONE-X',
      catalog,
    )!;
    expect(() =>
      identifiers.assignProductBarcode(phone, '4006381333931', catalog),
    ).toThrow(errorWith(ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE));

    // ...until the laptop gives it up.
    save(identifiers.removeProductBarcode(scannable).state);
    expect(
      identifiers.assignProductBarcode(phone, '4006381333931', catalog)
        .newValue,
    ).toBe('4006381333931');
  });
});
