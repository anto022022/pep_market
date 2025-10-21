import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { StageStatus } from "src/interface/common";
import { Schema as MongooseSchema } from "mongoose";
import {
  OfferType,
  PriceRangePricing,
} from "src/interface/liveProduct/productForm.interface";
import { PricingType } from "src/enum/pricingTypeEnum";
import { AvailabilityType } from "src/enum/availabilityType.enum";

// Sub export classes
export class CountryOfOrigin {
  @Prop()
  name: string;

  @Prop()
  code: string;
}

export class Category {
  @Prop()
  _id: Types.ObjectId;

  @Prop()
  name: string;
}

export class SubCategory {
  @Prop()
  _id: Types.ObjectId;

  @Prop()
  name: string;
}

export class SuggestCategory {
  @Prop()
  industry: string;

  @Prop()
  reason: string;

  @Prop()
  suggestedCategory: string;
}
export class ProductImage {
  @Prop()
  src: string;

  @Prop()
  alt: string;

  @Prop()
  exten: string;
  @Prop()
  size: number;
}

// Base class for pricing
@Schema({ _id: false, discriminatorKey: "pricingType" })
export class PricingBase {
  pricingType?: PricingType;
}

export const PricingBaseSchema = SchemaFactory.createForClass(PricingBase);

// Fixed pricing class inherits from PricingBase
@Schema({ _id: false })
export class FixedPricing extends PricingBase {
  // @Prop({ required: true })
  @Prop()
  unitPrice: number;
}

export const FixedPricingSchema = SchemaFactory.createForClass(FixedPricing);

// Variable pricing class inherits from PricingBase
@Schema({ _id: false })
export class VariablePricing extends PricingBase {
  // @Prop({ required: true })
  @Prop()
  minPrice: number;

  // @Prop({ required: true })
  @Prop()
  maxPrice: number;
}

export const VariablePricingSchema =
  SchemaFactory.createForClass(VariablePricing);

// Bulk price schema
@Schema({ _id: false })
export class BulkPrice {
  @Prop() minQty: number;
  @Prop() maxQty: number;
  @Prop() price: number;
}

export const BulkPriceSchema = SchemaFactory.createForClass(BulkPrice);

// Bulk pricing class inherits from PricingBase
@Schema({ _id: false })
export class BulkPricing extends PricingBase {
  @Prop() unit: string;
  @Prop({ type: [BulkPriceSchema], required: true })
  bulkPrices: BulkPrice[];
}

export const BulkPricingSchema = SchemaFactory.createForClass(BulkPricing);

@Schema({ _id: false })
export class NegotiablePricing extends PricingBase {}

export const NegotiablePricingSchema =
  SchemaFactory.createForClass(NegotiablePricing);

@Schema({ _id: false })
export class QuotePricing extends PricingBase {}

export const QuotePricingSchema = SchemaFactory.createForClass(QuotePricing);

export class AttributeValue {
  @Prop({ required: true })
  name: string;

  @Prop({ default: false })
  isSelected: boolean;

  @Prop({ default: false })
  isRemoved: boolean;
}

export class Attribute {
  @Prop({ required: true })
  key: string;

  @Prop({ type: [AttributeValue], default: [] })
  values: AttributeValue[];

  @Prop({ default: true })
  isSuggested: boolean;

  @Prop({ default: 0 })
  isValid: number;
}

export class VariantAttribute {
  @Prop({ required: true })
  key: string;

  @Prop({ type: [String], default: undefined })
  values: string[];
}

@Schema()
export class Variant {
  @Prop({ required: true })
  variantName: string;

  @Prop({ type: [ProductImage], default: undefined })
  variantImg: ProductImage[];

  @Prop({ type: PricingBaseSchema })
  pricing: PricingBase;

  @Prop({ type: Object })
  attributes: Record<string, string>;

  @Prop({ default: false })
  available: boolean;

  @Prop()
  skuCode: string;

  @Prop()
  minOrderQuantity: number;

  @Prop()
  moqUnit: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: true })
  isActive: boolean;
}
export const VariantSchema = SchemaFactory.createForClass(Variant);
const variantPricingPath = VariantSchema.path(
  "pricing"
) as MongooseSchema.Types.Subdocument;
variantPricingPath.discriminator(PricingType.FIXED, FixedPricingSchema);
variantPricingPath.discriminator(
  PricingType.PRICE_RANGE,
  VariablePricingSchema
);
variantPricingPath.discriminator(PricingType.BULK, BulkPricingSchema);
variantPricingPath.discriminator(
  PricingType.NEGOTIABLE,
  NegotiablePricingSchema
);
variantPricingPath.discriminator(PricingType.REQUEST_QUOTE, QuotePricingSchema);

export class ProductionLeadTime {
  @Prop()
  min_day: number;

  @Prop()
  max_day: number;

  @Prop()
  min_quantity: number;

  @Prop()
  max_quantity: number;

  @Prop()
  unit: string;
}

export class ProductCapacityPricing {
  @Prop()
  quantity?: number;

  @Prop()
  unit?: string;

  @Prop()
  duration?: string;
}

export class SampleLeadTime {
  @Prop({ type: Number, default: null })
  min_day: number | null;

  @Prop({ type: Number, default: null })
  max_day: number | null;
}
export class DispatchLeadTime {
  @Prop({ type: Number, default: null })
  min_day: number | null;

  @Prop({ type: Number, default: null })
  max_day: number | null;
}
@Schema({ _id: false, discriminatorKey: "availabilityType" })
export class SampleAvailabilityBase {
  availabilityType: AvailabilityType;
}

export const SampleAvailabilityBaseSchema = SchemaFactory.createForClass(
  SampleAvailabilityBase
);

@Schema({ _id: false })
export class FreeSample extends SampleAvailabilityBase {}

export const FreeSampleSchema = SchemaFactory.createForClass(FreeSample);

@Schema({ _id: false })
export class PaidSample extends SampleAvailabilityBase {
  @Prop({ required: true })
  samplePrice: number;

  @Prop({ required: true })
  sampleUnit: string;

  @Prop({ required: true })
  sampleLeadTime: SampleLeadTime;
}

export const PaidSampleSchema = SchemaFactory.createForClass(PaidSample);

@Schema({ _id: false })
export class RefundableSample extends SampleAvailabilityBase {
  @Prop({ required: true })
  samplePrice: number;

  @Prop({ required: true })
  sampleUnit: string;

  @Prop({ required: true })
  sampleLeadTime: SampleLeadTime;
}

export const RefundableSampleSchema =
  SchemaFactory.createForClass(RefundableSample);

@Schema({ _id: false })
export class NoSample extends SampleAvailabilityBase {}

export const NoSampleSchema = SchemaFactory.createForClass(NoSample);

export class Certificates {
  @Prop()
  name: string;

  @Prop()
  src: string;

  @Prop()
  alt: string;

  @Prop()
  exten: string;

  @Prop()
  size: number;
}

export class FAQ {
  @Prop()
  question: string;

  @Prop()
  answer: string;
}

export class Currency {
  @Prop({ type: String, required: true, unique: true, trim: true })
  code: string;

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: String, required: true, trim: true })
  symbol: string;
}

export class ProductStageFields {
  @Prop({ type: String, enum: StageStatus, default: StageStatus.COMPLETED })
  ProductInformation: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.ACTIVE })
  PricingAndMoq: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  Specification: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  ProductDescription: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  ProductionAndStock: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  PaymentTerms: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  ShippingDetails: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  AdditionalDetails: string;
}

@Schema({ _id: false })
export class ProductQuickStageFields {
  @Prop({ type: String, enum: StageStatus, default: StageStatus.COMPLETED })
  productQuickInsert: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.ACTIVE })
  productQuickPatchImg: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  productQuickPatchDesc: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  productQuickPatchPricing: string;
}

export class OfferTypeSchema {
  @Prop({ enum: OfferType })
  offerType: string;
}

export class FixedAndLimited extends OfferTypeSchema {
  @Prop({ required: true })
  discountPercent: number;

  @Prop()
  minQty?: number;

  @Prop()
  maxQty?: number;

  @Prop()
  unit?: string;

  @Prop()
  currency?: string;

  @Prop({ required: true, type: Object })
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
}

export class globalRatings {
  @Prop({ type: Number, default: 0, max: 5, min: 0 })
  averageRating: number;

  @Prop({ type: Number, default: 0, min: 0 })
  totalRatings: number;
}

export class BuyMore extends OfferTypeSchema {
  @Prop({ required: true })
  buyQty: number;

  @Prop({ required: true })
  freeQty: number;

  @Prop({ required: true })
  unit: string;
}

export class LowMoq extends OfferTypeSchema {
  @Prop({ required: false })
  discountPercent?: number;

  @Prop({ required: false })
  minQty: number;

  @Prop()
  maxQty?: number;

  @Prop()
  unit: string;

  @Prop()
  currency?: string;

  @Prop({ type: Object, required: false })
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
}
export class activeOffer {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: "selloffers" })
  offerId: Types.ObjectId;

  @Prop({ type: Object })
  offerInfo: FixedAndLimited | BuyMore | LowMoq;

  @Prop({ type: Date })
  expires: Date;

  @Prop({ type: Boolean, default: false })
  validOffer: boolean;

  @Prop({ type: Boolean, default: false })
  isApproved: boolean;
}

function ApiProperty(): (target: LowMoq, propertyKey: "unit") => void {
  throw new Error("Function not implemented.");
}
