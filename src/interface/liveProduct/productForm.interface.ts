import { Types } from "mongoose";
import {
  ProductSpecificSortEnum,
  SupplierSpecificSortEnum,
} from "src/enum/liveProducts.enum";
import { PricingType } from "src/enum/pricingTypeEnum";
import { StageStatus } from "../common";
export interface ProductInformation {
  productName: string;
  showcase: boolean;
  productKeyword: string[];
  category: Category;
  subCategory: Category;
  productCategory?: Category;
  categorySuggestion?: CategorySuggestion;
  productGroup: string;
}
export interface DescriptiveMedia {
  productDescription: string;
  productImage: ProductImage[];
  productVideo?: string;
}
export interface AttributesBrochure {
  referenceCode?: string;
  productBrochure?: string;
  attributes?: Attribute[];
}
export interface DescriptionSpecification {
  detailedDescription?: string;
  productApplications?: string;
}
export interface AvailableOrigin {
  brandName?: string;
  stockAvailability?: "inStock" | "outOfStock";
  countryOfOrigin: object;
}

export interface Pricing {
  pricingType: PricingType;
}

export interface FixedPricing extends Pricing {
  pricingType: PricingType.FIXED;
  unitPrice: number;
}

export interface PriceRangePricing extends Pricing {
  pricingType: PricingType.PRICE_RANGE;
  minPrice: number;
  maxPrice: number;
}

export interface BulkPricing extends Pricing {
  pricingType: PricingType.BULK;
  bulkPrices: { unit: string; minQty: number; maxQty: number; price: number }[];
}

export interface NegotiablePricing extends Pricing {
  pricingType: PricingType.NEGOTIABLE;
  negotiablePrice: number;
}

export interface QuotePricing extends Pricing {
  pricingType: PricingType.REQUEST_QUOTE;
  quotePrice: number;
}

export type ProductPricing =
  | FixedPricing
  | PriceRangePricing
  | BulkPricing
  | NegotiablePricing
  | QuotePricing;
export interface Currency {
  code: string;

  name: string;

  symbol: string;
}
export interface CapacityPricing {
  productCapacityPricing?: ProductCapacityPricing;
  priceRange: boolean;
  price?: number;
  minPrice?: number;
  maxPrice?: number;
  currency: Currency;
  units: string;
  slabs?: Slab[];
  international: boolean;
  fob?: Fob;
  minOrderQuantity: number;
  minOrderUnit: string;
}
export interface PaymentDelivery {
  samplesAvailable: boolean;
  samplesFree: boolean;
  samplePrice?: number;
  sampleQuantity?: number;
  sampleUnit?: string;
  paymentMethods?: (
    | "credit"
    | "cash"
    | "cheque"
    | "demandDraft"
    | "paypal"
    | "moneyGram"
    | "westerUnion"
    | "others"
  )[];
  otherPaymentMethod?: string;
  deliveryTime?: Date;
  deliveryNumeric: number;
}
export interface ShippingDetails {
  shippingType?: "Standard Shipping" | "Express Shipping";
  shippingMethod?: "Sea" | "Air" | "Road";
  packagingDetails?: string;
}
export interface AdditionalDetails {
  portOfDispatch?: string;
  additionalInfo?: string;
  faqs?: FAQ[];
}

export interface ProductStage {
  ProductInformation: "completed" | "active" | "pending";
  PricingAndMoq: "completed" | "active" | "pending";
  Specification: "completed" | "active" | "pending";
  ProductDescription: "completed" | "active" | "pending";
  ProductionAndStock: "completed" | "active" | "pending";
  PaymentTerms: "completed" | "active" | "pending";
  ShippingDetails: "completed" | "active" | "pending";
  AdditionalDetails: "completed" | "active" | "pending";
}

// Chunk interfaces

export interface Category {
  _id: Types.ObjectId;
  name: string;
}
export interface CategorySuggestion {
  industry: string;
  reason: string;
  suggestedCategory: string;
}
export interface ProductImage {
  src: string;
  alt: string;
  exten: string;
  size: number;
}

export interface Slab {
  slabMinQty?: number;
  slabMaxQty?: number;
  slabPrice?: number;
}

export interface ProductCapacityPricing {
  quantity?: number;
  unit?: string;
  duration?: string;
}

export interface Fob {
  fobMinPrice?: number;
  fobMaxPrice?: number;
  fobUnit?: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface AttributeValue {
  name: string;
  isSelected: boolean;
  isRemoved: boolean;
}

export interface Attribute {
  key: string;
  values: AttributeValue[];
}

export interface VariantAttribute {
  key: string;
  values: string[];
}

export interface Variant {
  _id: string;
  variantName: string;
  variantImg: ProductImage[];
  price: number;
  minPrice: number;
  maxPrice: number;
  attributes: Record<string, string>;
  available: boolean;
  isDeleted: boolean;
  isActive: boolean;
}

export const DEFAULT_PRODUCT_STAGE = {
  ProductInformation: StageStatus.COMPLETED,
  PricingAndMoq: StageStatus.ACTIVE,
  Specification: StageStatus.PENDING,
  ProductDescription: StageStatus.PENDING,
  ProductionAndStock: StageStatus.PENDING,
  PaymentTerms: StageStatus.PENDING,
  ShippingDetails: StageStatus.PENDING,
  AdditionalDetails: StageStatus.PENDING,
};

export interface ProductGroup {
  groupName: string;
}
export interface getProductGroup {
  search?: string;
}

export interface archiveInterface {
  id: string[];
  status: boolean;
}

export const ProjectionMap: Record<string, Record<string, 1>> = {
  ProductInformation: {
    productName: 1,
    productDescription: 1,
    skuCode: 1,
    category: 1,
    subCategory: 1,
    productCategory: 1,
    categorySuggestion: 1,
    productImage: 1,
    productBrochure: 1,
    countryOfOrigin: 1,
  },
  PricingAndMoq: {
    currency: 1,
    pricing: 1,
    minOrderQuantity: 1,
    moqUnit: 1,
  },
  Specification: {
    attributes: 1,
    variantAttributes: 1,
    variants: 1,
  },
  ProductDescription: {
    detailedDescription: 1,
    productApplications: 1,
  },
  ProductionAndStock: {
    productionLeadTime: 1,
    productionCapacity: 1,
    stockAvailability: 1,
    samplesAvailability: 1,
  },
  PaymentTerms: {
    paymentTerms: 1,
    customPaymentTerm: 1,
    paymentMethods: 1,
    otherPaymentMethod: 1,
  },
  ShippingDetails: {
    internationalShipping: 1,
    shippingMethod: 1,
    incoTerms: 1,
    portOfDispatch: 1,
    dispatchLeadTime: 1,
    shippingUnit: 1,
    shippingQty: 1,
    shipmentIdentifier: 1,
  },
  AdditionalDetails: {
    additionalInfo: 1,
    faqs: 1,
    isCustomizable: 1,
    customization: 1,
    brandName: 1,
    productGroup: 1,
    certificates: 1,
    productVideo: 1,
    youtubeUrl: 1,
    productKeyword: 1,
  },
};

interface DescriptionBody {
  lan: string;
  max_length: number;
}

interface DescriptionParam {
  _id: string; // or `MongoId` if you're using a custom type
}

interface DescriptionQuery {
  page: string;
}
export interface ProductDescriptionPayload {
  body: DescriptionBody;
  param: DescriptionParam;
  query?: DescriptionQuery;
}

export interface ProductionLeadTimeDTO {
  min_day: number;
  max_day: number;
  min_quantity: number;
  max_quantity: number;
  unit: string;
}

export interface ProductShortDescriptionPayload {
  lan: string;
  max_length: number;
  productName?: string;
  category?: string;
  subCategory?: string;
  productCategory?: string;
}

export const INCOTERMS = [
  "EXW",
  "FOB",
  "CIF",
  "DDP",
  "DAP",
  "FCA",
  "CPT",
  "CIP",
] as const;

export type Incoterm = (typeof INCOTERMS)[number];
export enum OfferType {
  FIXED_DISCOUNT = "fixedDiscount",
  LIMITED_TIME = "limitedTime",
  LOW_MOQ = "lowMOQ",
  BUY_MORE = "buyMore",
}

export interface PriceRangePricing extends Pricing {
  pricingType: PricingType.PRICE_RANGE;
  minPrice: number;
  maxPrice: number;
}

export interface productListQuery {
  category_id?: string;
  subcategory_id?: string;
  productCategory_id?: string;
  productSearch?: string;
  similarTo?: string;
  filterBy?: string;
  specificSort?: ProductSpecificSortEnum;
  page: number;
  limit: number;
  productOf?: string;
}
export interface supplierListQuery {
  category_id?: string;
  subcategory_id?: string;
  productCategory_id?: string;
  productSearch?: string;
  filterBy?: string;
  specificSort?: SupplierSpecificSortEnum;
  page: number;
  limit: number;
}

export interface productSearchListQuery {
  search: string;
  page: number;
  limit: number;
}

export interface productCategoryListQuery {
  subcategory_id?: string;
  page: number;
  limit: number;
}

export interface faqCategoryList {
  question: string;
  answer_html: string;
};
