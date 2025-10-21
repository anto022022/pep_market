import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { Schema as MongooseSchema } from "mongoose";
import { Variant, VariantSchema } from "../liveProduct/supportSchema";

export class SelectedVariants {
    @Prop({ required: true })
    _id: Types.ObjectId;
    @Prop({ required: true })
    quantity: number;
 ;
  }

export type RfqCartDocument = RfqCart & Document;
@Schema({ timestamps: true })
export class RfqCart extends Document {
  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  productId: Types.ObjectId;
  
  @Prop({ type: [VariantSchema], default: undefined })
  variants: Variant[];

  @Prop()
  selectedVariants:SelectedVariants

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  totalOrderQuantity:number

}

export const RfqCartSchema = SchemaFactory.createForClass(RfqCart);
