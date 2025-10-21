import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { CountryOfOrigin } from "../liveProduct/supportSchema";

export type EnquiryDocument = Enquiry & Document;
export class PhoneNumber {
  @Prop({ required: true })
  countryCode: string;

  @Prop({ required: true })
  number: string;
}
@Schema({ timestamps: true, collection: "enquiries" })
export class Enquiry {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({
    required: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // basic email pattern
  })
  email: string;

  @Prop({ required: true, type: () => PhoneNumber })
  mobile: PhoneNumber;

  @Prop({ required: true, type: () => CountryOfOrigin })
  country: CountryOfOrigin;

  @Prop({ required: true, trim: true, maxlength: 5000 })
  message: string;

  @Prop({
    type: Types.ObjectId,
    ref: "catalog_datas",
    required: false,
    set: (v: string | Types.ObjectId) =>
      typeof v === "string" ? new Types.ObjectId(v) : v,
  })
  catalogId?: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: "users",
    required: false,
    set: (v: string | Types.ObjectId) =>
      typeof v === "string" ? new Types.ObjectId(v) : v,
  })
  userId?: Types.ObjectId;

  @Prop({
    default: false,
    comment: "Whether supplier responded to the enquiry",
  })
  isResponded: boolean;
}

export const EnquirySchema = SchemaFactory.createForClass(Enquiry);
