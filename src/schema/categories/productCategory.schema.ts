import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ProductCategoryDocument = ProductCategory & Document;

@Schema({ timestamps: true })
export class ProductCategory {
  @Prop({ required: true, unique: true })
  uniqueId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: "SubCategory", required: true })
  parentId: Types.ObjectId;
}

export const ProductCategorySchema =
  SchemaFactory.createForClass(ProductCategory);
