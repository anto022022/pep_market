import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { Schema as MongooseSchema } from "mongoose";

export class FiltersValue {
  @Prop({ required: true })
  key: string;
  @Prop({ required: true })
  title: string;
  @Prop({ required: true })
  type: string;
  @Prop()
  value: Array<any>;
}

export type FiltersDocument = Filters & Document;
@Schema({ timestamps: true })
export class Filters extends Document {
  @Prop({
    type: Types.ObjectId,
    ref: "users",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  createdBy: Types.ObjectId;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  mappedId: string | Types.ObjectId;

  @Prop()
  filters: FiltersValue[];
}

export const FiltersSchema = SchemaFactory.createForClass(Filters);
