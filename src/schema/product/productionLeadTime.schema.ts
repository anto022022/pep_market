// main.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export class ValueItem {
    @Prop({ required: true })
    min_day: number;
  
    @Prop({ required: true })
    max_day: number;
  
    @Prop({ required: true })
    min_quantity: number;
  
    @Prop({ required: true })
    max_quantity: number;
  
    @Prop({ required: true })
    unit: string;
  }
export type SalesProductionLeadTimeDocument = SalesProductionLeadTime & Document;

@Schema({ timestamps: true })
export class SalesProductionLeadTime extends Document {
  @Prop({ type: Boolean, default: false })
  default: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User',}) 
  createdBy: Types.ObjectId;

  @Prop({  required: true })
  value: ValueItem[];
}

export const SalesProductionLeadTimeSchema = SchemaFactory.createForClass(SalesProductionLeadTime);
