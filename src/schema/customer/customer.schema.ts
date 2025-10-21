import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, SchemaType, Types } from "mongoose";
import {
  CustomerLifeCycle,
  CustomerSource,
  CustomerStatus,
} from "src/interface/customer/customer";

export class CountryOfOrigin {
  @Prop()
  name: string;

  @Prop()
  code: string;
}
export class Responses {
  @Prop({
    type: [Types.ObjectId],
    ref: "leads",
    set: (v: (string | Types.ObjectId)[]) =>
      v.map((id) => new Types.ObjectId(id)),
  })
  leads: Types.ObjectId[];

  @Prop({
    type: [Types.ObjectId],
    ref: "quotes",
    set: (v: (string | Types.ObjectId)[]) =>
      v.map((id) => new Types.ObjectId(id)),
  })
  quoteIds: Types.ObjectId[];

  @Prop()
  threadIds: string[];
}
export type CustomerDocument = Customer & Document;
@Schema({ timestamps: true })
export class Customer extends Document {
  @Prop({ maxlength: 100 })
  contactName: string;

  @Prop({ maxlength: 100 })
  companyName: string;
  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  user_id: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;

  @Prop()
  lastContactedAt: Date;

  @Prop()
  email: string;

  @Prop()
  jobTitle: string;

  @Prop()
  phoneNo: string;

  @Prop()
  whatsAppNo: string;

  @Prop({ enum: CustomerSource, default: CustomerSource.OFFLINE })
  source: CustomerSource;

  @Prop()
  country: CountryOfOrigin;

  @Prop({ enum: CustomerLifeCycle, default: CustomerLifeCycle.LEAD })
  lifeCycle: CustomerLifeCycle;

  @Prop({ enum: CustomerStatus, default: CustomerStatus.ACTIVE })
  status: CustomerStatus;

  @Prop({
    type: Responses,
    default: () => ({
      leads: [],
      threadIds: [],
      quoteIds: [],
    }),
  })
  responses: Responses;

  @Prop()
  isArchived: boolean;

  @Prop()
  isDraft: boolean;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
