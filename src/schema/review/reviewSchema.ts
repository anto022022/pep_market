import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import {
  EndorsmentFlagEnum,
  ReviewFlagEnum,
  ReviewStatusEnum,
  ReviewTypeEnum,
} from "src/interface/Review/review";

export class Attachment {
  @Prop()
  src: string;

  @Prop()
  alt: string;

  @Prop()
  exten: string;
  @Prop()
  size: number;
}

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review extends Document {
  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({ type: String })
  reviewerName: string;

  @Prop({ type: Boolean, default: false })
  isHelpful: boolean;

  @Prop({
    type: Types.ObjectId,
    ref: "liveproducts",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  productId: Types.ObjectId;

  @Prop({ type: String, enum: ReviewTypeEnum, required: true })
  reviewType: ReviewTypeEnum;

  @Prop({ type: Number, default: 0, max: 5, min: 0 })
  rating: number;

  @Prop({ type: String, required: true })
  review: string;

  @Prop({
    type: String,
    enum: ReviewStatusEnum,
    default: ReviewStatusEnum.APPROVED,
  })
  status: ReviewStatusEnum;

  @Prop({ type: Types.ObjectId, ref: "users", default: undefined })
  approvedBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: EndorsmentFlagEnum,
    default: EndorsmentFlagEnum.UNVERIFIED_PURCHASE,
  })
  endorsmentFlag: EndorsmentFlagEnum;

  @Prop({ type: String, enum: ReviewFlagEnum, default: undefined })
  flag: ReviewFlagEnum;

  @Prop({ type: Types.ObjectId, ref: "users", default: undefined })
  flaggedBy: Types.ObjectId;

  @Prop({ type: String, default: undefined })
  flagReason: string;

  @Prop({ type: String, default: undefined })
  flagComment: string;

  @Prop({ type: [Attachment], default: undefined, length: 5 })
  attachments: Attachment[];
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
