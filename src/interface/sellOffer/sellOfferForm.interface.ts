import { CountryOfOrigin } from "src/schema/product/supportSchema";
import {
  FixedPricing,
  PriceRangePricing,
  BulkPricing,
  NegotiablePricing,
  QuotePricing,
  Currency,
} from "../product/productForm.interface";
import { StageStatus } from "../common";
import { ObjectId } from "mongoose";

export interface createOfferInterface {
  productId: string;
}

export interface offers {
  productId: string;
  createdBy: string;
  offerTitle: string;
  offerDescription: string;
  keyword?: Array<string>;
  marketFocus?: CountryOfOrigin[];
  offerType: OfferType;
  offerInfo: fixedAndLimited | buyMore | lowMoq;
  offerStartDate: string;
  offerEndDate: string;
  immediateStart: boolean;
}

export enum OfferType {
  FIXED_DISCOUNT = "fixedDiscount",
  LIMITED_TIME = "limitedTime",
  LOW_MOQ = "lowMOQ",
  BUY_MORE = "buyMore",
}

export interface fixedAndLimited {
  discountPercent: number;
  minQty?: number;
  maxQty?: number;
  unit?: string;
  currency?: Currency;
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
}

export interface buyMore {
  buyQty: number;
  freeQty: number;
  unit: string;
}

export interface lowMoq {
  discountPercent?: number;
  minQty: number;
  maxQty?: number;
  unit: string;
  currency?: Currency;
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
}

export const DEFAULT_SELL_OFFER_STAGE = {
  ProductDetails: StageStatus.COMPLETED,
  OfferDetails: StageStatus.ACTIVE,
  PaymentShipping: StageStatus.PENDING,
};
interface DescriptionParam {
  _id: string; // or `MongoId` if you're using a custom type
}
interface DescriptionQuery {
  page: string;
}

interface DescriptionBody {
  lan: string;
  max_length: number;
  offerDescription?: string;
  offerTitle?: string;
  offerType?: string;
  offerInfo?: object;
}
export interface SellOfferDescriptionPayload {
  body: DescriptionBody;
  param: DescriptionParam;
  query?: DescriptionQuery;
}
export const ProjectionMap: Record<string, Record<string, 1>> = {
  ProductDetails: {
    productId: 1,
  },
  OfferDetails: {
    offerTitle: 1,
    offerDescription: 1,
    keyword: 1,
    marketFocus1: 1,
    offerInfo: 1,
    offerStartDate: 1,
    offerEndDate: 1,
    immediateStart: 1,
    marketFocus: 1,
  },
  PaymentShipping: {
    internationalShipping: 1,
    shippingMethod: 1,
    dispatchLeadTime: 1,
    paymentMethods: 1,
    paymentTerms: 1,
    otherPaymentMethod: 1,
    customPaymentTerm: 1,
  },
};
