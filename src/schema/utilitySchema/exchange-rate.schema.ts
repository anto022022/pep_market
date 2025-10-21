import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type ExchangeRateDocument = ExchangeRate & Document;

@Schema({ timestamps: true })
export class ExchangeRate extends Document {
  @Prop({ required: true, type: String }) // ✅ Explicitly set type to String
  declare _id: string;

  @Prop({ required: true, type: String })
  source: string;

  @Prop({ type: Map, of: Number })
  quotes: Map<string, number>;

  // ✅ Add these for type support
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}

export const ExchangeRateSchema = SchemaFactory.createForClass(ExchangeRate);
