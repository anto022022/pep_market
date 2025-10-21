import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { Category } from "./supportSchema";
export type CatalogDocument = Catalog & Document;

@Schema({ timestamps: true, collection: "catalog_datas" })
export class Catalog {
  @Prop({ required: false, unique: true })
  subDomain: string;

  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;

  @Prop({ required: true })
  ownerName: string;

  @Prop({ required: true })
  businessTypeSpecific: string[];

  @Prop({ required: true })
  businessType: string;

  @Prop({ required: false })
  businessOf: string;

  @Prop({ type: Category })
  industry: Category;

  @Prop({ default: "pending", enum: ["pending", "approved", "rejected"] })
  status: string;

  @Prop({ type: [Types.ObjectId], ref: "LiveProduct" })
  productIds: Types.ObjectId[];

  @Prop({
    type: Object,
    default: {
      views: 0,
      shares: 0,
    },
  })
  analytics: {
    views: number;
    shares: number;
  };

  @Prop({
    type: Object,
    default: {
      homepage: "active",
      products: "pending",
    },
  })
  catalogStage: {
    homepage: string;
    products: string;
  };
  @Prop({
    default: false,
    comment: "Indicates whether the catalog is published",
  })
  isCatalogPublished: boolean;
  @Prop({
    type: [
      {
        ip: { type: String, required: true },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
    comment: "List of IP addresses with the date they viewed the catalog",
  })
  viewedIPs: { ip: string; viewedAt: Date }[];
  @Prop({
    type: [
      {
        ip: { type: String, required: true },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
    comment:
      "List of IP addresses with the date they made impression in the catalog",
  })
  impressionIPs: { ip: string; updatedAt: Date }[];
  @Prop({
    default: 0,
    comment: "views",
  })
  views: number;
  @Prop({
    default: 0,
    comment: "impression",
  })
  impression: number;
}

export const CatalogSchema = SchemaFactory.createForClass(Catalog);
CatalogSchema.index({ createdBy: 1 });
