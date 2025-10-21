import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, SchemaType, Types } from "mongoose";
import {
  Category,
  ProductStageFields,
  FAQ,
  Attribute,
  ProductImage,
  CountryOfOrigin,
  ProductCapacityPricing,
  Variant,
  VariantAttribute,
  VariantSchema,
  SuggestCategory,
  FixedPricingSchema,
  VariablePricingSchema,
  BulkPricingSchema,
  PricingBase,
  PricingBaseSchema,
  NegotiablePricing,
  NegotiablePricingSchema,
  QuotePricingSchema,
  ProductionLeadTime,
  SampleAvailabilityBase,
  SampleAvailabilityBaseSchema,
  FreeSampleSchema,
  NoSampleSchema,
  PaidSampleSchema,
  RefundableSampleSchema,
  Certificates,
  ProductQuickStageFields,
  DispatchLeadTime,
  activeOffer,
  Currency,
  VariantDocument,
} from "./supportSchema";
import {
  DEFAULT_PRODUCT_STAGE,
  Incoterm,
} from "src/interface/product/productForm.interface";
import { Schema as MongooseSchema } from "mongoose";
import { PaymentTerm } from "src/enum/salesProduct.enum";
import { AvailabilityType } from "src/enum/availabilityType.enum";
import { PricingType } from "src/enum/pricingTypeEnum";
import { ItemStatus } from "src/interface/common";

export type SalesProductDocument = SalesProduct & Document;
@Schema({ timestamps: true })
export class SalesProduct extends Document {
  @Prop({ maxlength: 100 })
  productName: string;

  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;

  @Prop({ maxlength: 500 })
  productDescription: string;

  @Prop()
  skuCode: string;

  @Prop({ type: Category, required: false })
  category: Category;

  @Prop({ type: Category, required: false })
  subCategory: Category;

  @Prop({ type: Category, required: false })
  productCategory: Category;

  @Prop({ type: SuggestCategory, required: false })
  categorySuggestion: SuggestCategory;

  @Prop({ type: [ProductImage], default: undefined })
  productImage: ProductImage[];

  @Prop()
  productBrochure?: ProductImage;

  @Prop({ type: CountryOfOrigin })
  countryOfOrigin: CountryOfOrigin;

  @Prop()
  currency: Currency;

  @Prop({ type: PricingBaseSchema })
  pricing: PricingBase;

  @Prop()
  minOrderQuantity: number;

  @Prop()
  moqUnit: string;

  @Prop({ type: [Attribute], default: undefined })
  attributes?: Attribute[];

  @Prop({ type: [VariantAttribute], default: undefined })
  variantAttributes: VariantAttribute[];

  @Prop({ type: [VariantSchema], default: undefined })
  variants: VariantDocument[];

  @Prop({ maxlength: 25000 })
  detailedDescription?: string;

  @Prop({ maxlength: 4000 })
  productApplications?: string;

  @Prop()
  productionLeadTime: ProductionLeadTime;

  @Prop()
  productionCapacity: ProductCapacityPricing;

  @Prop({ enum: ["inStock", "outOfStock"] })
  stockAvailability?: string;

  @Prop({ type: SampleAvailabilityBaseSchema })
  samplesAvailability: SampleAvailabilityBase;

  @Prop({ enum: PaymentTerm })
  paymentTerms?: PaymentTerm;

  @Prop()
  customPaymentTerm: string;

  @Prop({
    type: [String],
    enum: [
      "credit",
      "cash",
      "cheque",
      "demandDraft",
      "paypal",
      "moneyGram",
      "westerUnion",
      "others",
    ],
    default: undefined,
  })
  paymentMethods?: string[];

  @Prop()
  otherPaymentMethod?: string;

  @Prop({ enum: ["yes", "no", "uponRequest"] })
  internationalShipping?: string;

  @Prop({
    type: [String],
    enum: [
      "Sea",
      "Air",
      "Road",
      "Rail",
      "Courier",
      "Buyer-Arranged",
      "Local-Delivery",
    ],
    default: undefined,
  })
  shippingMethod?: string[];

  @Prop()
  incoTerms: Incoterm;

  @Prop()
  portOfDispatch?: string;

  @Prop()
  dispatchLeadTime: DispatchLeadTime;

  @Prop()
  shippingUnit?: string;

  @Prop()
  shippingQty?: number;

  @Prop()
  shipmentIdentifier?: string;

  @Prop()
  isCustomizable: boolean;

  @Prop({ default: undefined })
  customization: string[];

  @Prop({ default: undefined })
  productKeyword: string[];

  @Prop()
  brandName?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: "salesproductgroups" })
  productGroup: Types.ObjectId;

  @Prop({ default: undefined })
  certificates: Certificates[];

  @Prop()
  productVideo?: ProductImage;

  @Prop()
  youtubeUrl?: string;

  @Prop({ default: true })
  isDraft?: boolean;

  @Prop({ default: false })
  isQuickInsert?: boolean;

  @Prop({ default: false })
  isArchived?: boolean;

  @Prop({ default: false })
  showcase: boolean;

  @Prop({ type: [FAQ], default: undefined })
  faqs?: FAQ[];

  @Prop({
    type: ProductStageFields,
    default: DEFAULT_PRODUCT_STAGE,
    required: true,
  })
  productStage: ProductStageFields;

  @Prop({
    type: ProductQuickStageFields,
    required: false,
  })
  productQuickStage: ProductQuickStageFields;

  @Prop({ enum: ItemStatus, default: ItemStatus.PENDING })
  status: ItemStatus;

  @Prop({
    type: activeOffer,
    default: undefined,
  })
  activeOffer: activeOffer;
  @Prop({
    type: Types.ObjectId,
    ref: "LiveProduct",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  liveProductId: Types.ObjectId;
  @Prop()
  productId?: string;

  @Prop({
    type: Types.ObjectId,
    ref: "adminusers",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  assignTo: Types.ObjectId;

  @Prop({ default: false })
  showInCatalog: boolean;
}

export const SalesProductSchema = SchemaFactory.createForClass(SalesProduct);
// SalesProductSchema.set("strict", false);
const pricingPath = SalesProductSchema.path(
  "pricing"
) as MongooseSchema.Types.Subdocument;
pricingPath.discriminator(PricingType.FIXED, FixedPricingSchema);
pricingPath.discriminator(PricingType.PRICE_RANGE, VariablePricingSchema);
pricingPath.discriminator(PricingType.BULK, BulkPricingSchema);
pricingPath.discriminator(PricingType.NEGOTIABLE, NegotiablePricingSchema);
pricingPath.discriminator(PricingType.REQUEST_QUOTE, QuotePricingSchema);

const samplesAvailabilityPath = SalesProductSchema.path(
  "samplesAvailability"
) as MongooseSchema.Types.Subdocument;
samplesAvailabilityPath.discriminator(AvailabilityType.FREE, FreeSampleSchema);
samplesAvailabilityPath.discriminator(
  AvailabilityType.NO_SAMPLE,
  NoSampleSchema
);
samplesAvailabilityPath.discriminator(AvailabilityType.PAID, PaidSampleSchema);
samplesAvailabilityPath.discriminator(
  AvailabilityType.REFUNDABLE,
  RefundableSampleSchema
);
