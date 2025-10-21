export enum RFQType {
  SHORT = "short",
  LONG = "long",
}
export interface ListQuery {
  rfq: RFQType;
  currencyCode: string;
}
export interface SelectedVariant {
  _id: string;
  quantity: number;
}
export interface CreateRfqCart {
  productId: string;
  selectedVariants?: SelectedVariant[];
  totalOrderQuantity: number;
}
export interface UpdateRfqCart {
  selectedVariants?: SelectedVariant[];
  totalOrderQuantity?: number;
}
