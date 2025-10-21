import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Schema as MongooseSchema, Types } from "mongoose";
import { Incoterm } from "src/interface/liveProduct/productForm.interface";
import {
  activeOffer,
  Attribute,
  BulkPricingSchema,
  Category,
  Certificates,
  CountryOfOrigin,
  Currency,
  DispatchLeadTime,
  FAQ,
  FixedPricingSchema,
  FreeSampleSchema,
  globalRatings,
  NegotiablePricingSchema,
  NoSampleSchema,
  PaidSampleSchema,
  PricingBase,
  PricingBaseSchema,
  ProductCapacityPricing,
  ProductImage,
  ProductionLeadTime,
  ProductQuickStageFields,
  QuotePricingSchema,
  RefundableSampleSchema,
  SampleAvailabilityBase,
  SampleAvailabilityBaseSchema,
  SuggestCategory,
  VariablePricingSchema,
  Variant,
  VariantAttribute,
  VariantSchema,
} from "./supportSchema";

import { AvailabilityType } from "src/enum/availabilityType.enum";
import { PricingType } from "src/enum/pricingTypeEnum";
import { PaymentTerm } from "src/enum/salesProduct.enum";
import { ItemStatus } from "src/interface/common";

export type LiveProductDocument = LiveProduct & Document;
@Schema({ timestamps: true })
export class LiveProduct extends Document {
  @Prop({ maxlength: 100 })
  productName: string;

  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    ref: "businessprofiles",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  businessOf: Types.ObjectId;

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
  variants: Variant[];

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

  @Prop({ default: 0 })
  leadsReceived: number;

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

  @Prop({ default: 0 })
  reviews: number;

  @Prop({ type: globalRatings })
  globalRatings: globalRatings;

  @Prop({ default: 0 })
  inquiries: number;
  @Prop({ default: 0 })
  wishList: number;
  @Prop({ default: 0 })
  searchPopular: number;
  @Prop({
    type: {
      shares: { type: Number, default: 0 },
      views: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      likes: { type: Number, default: 0 },
    },
    default: {},
  })
  analytics: {
    shares: number;
    views: number;
    clicks: number;
    likes: number;
  };
  @Prop({ default: false })
  showInCatalog: boolean;
}

export const LiveProductSchema = SchemaFactory.createForClass(LiveProduct);
// SalesProductSchema.set("strict", false);
const pricingPath = LiveProductSchema.path(
  "pricing"
) as MongooseSchema.Types.Subdocument;
pricingPath.discriminator(PricingType.FIXED, FixedPricingSchema);
pricingPath.discriminator(PricingType.PRICE_RANGE, VariablePricingSchema);
pricingPath.discriminator(PricingType.BULK, BulkPricingSchema);
pricingPath.discriminator(PricingType.NEGOTIABLE, NegotiablePricingSchema);
pricingPath.discriminator(PricingType.REQUEST_QUOTE, QuotePricingSchema);

const samplesAvailabilityPath = LiveProductSchema.path(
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

LiveProductSchema.index({ uniqueId: 1 });
LiveProductSchema.index({ "category.uniqueId": 1 });
LiveProductSchema.index({ "subCategory.uniqueId": 1 });
LiveProductSchema.index({ "productCategory.uniqueId": 1 });
LiveProductSchema.index({ createdBy: 1 });
LiveProductSchema.index({ createdAt: 1 });
LiveProductSchema.index({ createdAt: -1 });
LiveProductSchema.index({ businessOf: 1 });
LiveProductSchema.index({ productDescription: 1 });
LiveProductSchema.index({ productName: 1 });
LiveProductSchema.index({ "analytics.views": -1 });
LiveProductSchema.index({ inquiries: -1 });
LiveProductSchema.index({ "activeOffer.offerInfo.discountPercent": -1 });
LiveProductSchema.index({ productKeyword: 1 });

// LiveProductSchema.index({
//   productName: "text",
//   productDescription: "text",
//   productKeyword: "text",
// });
