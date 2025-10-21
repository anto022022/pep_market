import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { StageStatus } from "src/interface/common";
import { ApiProperty } from "@nestjs/swagger";
import {
  FixedPricing,
  PriceRangePricing,
  BulkPricing,
  NegotiablePricing,
  QuotePricing,
} from "src/interface/product/productForm.interface";
import { OfferType } from "src/interface/sellOffer/sellOfferForm.interface";
import { Currency } from "../product/supportSchema";

export class SellOfferStageFields {
  @Prop({ type: String, enum: StageStatus, default: StageStatus.COMPLETED })
  ProductDetails: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.COMPLETED })
  OfferDetails: string;

  @Prop({ type: String, enum: StageStatus, default: StageStatus.PENDING })
  PaymentShipping: string;
}

export class OfferTypeSchema {
  @Prop({ enum: OfferType })
  offerType: string;
}

export class FixedAndLimited extends OfferTypeSchema {
  @ApiProperty()
  @Prop({ required: true })
  discountPercent: number;

  @Prop()
  minQty?: number;

  @Prop()
  maxQty?: number;

  @Prop()
  unit?: string;

  @Prop({ type: Currency })
  currency?: Currency;

  @Prop({ required: true, type: Object })
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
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

  @ApiProperty()
  @Prop()
  unit: string;

  @Prop({ type: Currency })
  currency?: Currency;

  @Prop({ type: Object, required: false })
  pricing:
    | FixedPricing
    | PriceRangePricing
    | BulkPricing
    | NegotiablePricing
    | QuotePricing;
}
