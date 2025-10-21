import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type CategoryDocument = Category & Document;

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true, unique: true })
  uniqueId: string;

  @Prop({ required: true, unique: true })
  liveUrl: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: [Types.ObjectId], ref: "SubCategory" })
  mappedChildren: Types.ObjectId[];
}

export const CategorySchema = SchemaFactory.createForClass(Category);
