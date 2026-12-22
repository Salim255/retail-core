import { ProductUnit } from './product-unit.type.js';

/**
 * What is needed to define a new product. Optional fields default to:
 * barcode null, description '', categoryId null, unitOfMeasure PIECE.
 */
export interface NewProductDefinition {
  readonly productId: string;
  readonly sku: string;
  readonly barcode?: string | null;
  readonly name: string;
  readonly description?: string;
  readonly categoryId?: string | null;
  readonly unitOfMeasure?: ProductUnit;
  readonly sellingPrice: number;
  readonly currency: string;
}
