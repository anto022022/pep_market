import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, Types } from "mongoose";
import { MongoId } from "src/interface/common";
export type SalesProductGroupDocument = SalesProductGroup & Document;

@Schema({ timestamps: true })
export class SalesProductGroup extends Document {
  @Prop({ maxlength: 100 })
  groupName: string;

  @Prop()
  mappedProductId: MongoId[];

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
}

export const SalesProductGroupSchema =
  SchemaFactory.createForClass(SalesProductGroup);
