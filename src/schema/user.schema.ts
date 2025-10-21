/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, Types } from "mongoose";

export type UserDocument = User & Document;

export class complianceDetail {
  @Prop()
  businessName: string;

  @Prop()
  companyRegisterNumber: number;
  @Prop()
  VATNumber: string;
}

class BusinessAddress {
  @Prop()
  street: string;

  @Prop()
  city: string;

  @Prop()
  state: string;

  @Prop()
  zip: string;
}
export class contactInformation extends Document {
  @Prop()
  phoneNo: string;

  @Prop()
  email: string;

  @Prop({ type: BusinessAddress }) // Ensure the type is defined here
  businessAddress: BusinessAddress;
}

export class businessOperation extends Document {
  @Prop()
  businessName: string;

  @Prop()
  industry: string;

  @Prop()
  website: string;
  @Prop()
  productServiceDescription: string;
}

export class businessRepresentative extends Document {
  @Prop()
  name: string;
  @Prop()
  email: string;
  @Prop()
  jobTitle: string;
  @Prop()
  dateOfBirth: string;
  @Prop()
  phoneNo: string;
  @Prop()
  personalIdNo: number;
  @Prop({ type: BusinessAddress }) // Ensure the type is defined here
  homeAddress: BusinessAddress;
}
export class PersonalInformation {
  @Prop()
  name: string;

  @Prop()
  email: string;

  @Prop()
  dateOfBirth: string;
  @Prop()
  personalIdNo: number;
}

export class UnRegisterbusinessOperation {
  @Prop()
  businessName: string;

  @Prop()
  companyRegisterNumer: Number;

  @Prop()
  VATnubmer: string;
}
export class register extends Document {
  @Prop({ type: complianceDetail })
  complianceDetail: complianceDetail;

  @Prop()
  businessOperation?: businessOperation;

  @Prop()
  contactInformation: contactInformation;

  @Prop()
  businessRepresentative: businessRepresentative;
}

export class unregister extends Document {
  @Prop()
  personalInformation: PersonalInformation;

  @Prop()
  businessOperation: UnRegisterbusinessOperation;

  @Prop()
  contactInformation: contactInformation;
}

class CurrentPlan {
  @Prop()
  planId: string;

  @Prop()
  billingType: "monthly" | "yearly";

  @Prop()
  startDate: Date;

  @Prop()
  endDate: Date;

  @Prop({ default: false })
  isActive: boolean;

  @Prop({ default: false })
  isTrial: boolean;

  @Prop()
  paymentRefId?: string;
}
@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ type: mongoose.Schema.Types.ObjectId })
  roleId: string;

  @Prop()
  name: string;

  @Prop()
  email: string;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop()
  phoneNo: string;

  @Prop({ default: false })
  isPhoneNoVerified: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ default: false })
  isBlocked: boolean;

  @Prop()
  userType: string;
  @Prop()
  businessLocation: string;

  @Prop()
  businessType: string;

  @Prop({ type: register, default: {} })
  register: register;

  @Prop({ type: register, default: {} })
  nonprofit: register;

  @Prop({ type: unregister, default: {} })
  unregister: unregister;

  @Prop({ type: CurrentPlan })
  currentPlan?: CurrentPlan;
  @Prop({
    type: Types.ObjectId,
    ref: "businessprofiles",
    set: (v: string | Types.ObjectId) => new Types.ObjectId(v),
  })
  businessId: Types.ObjectId;
  // unknown type
  @Prop()
  supplierActivity: string;

  @Prop({ enum: ["trueAuth", "trueVerify"] })
  verification: string;
}

export const PlanSchema = SchemaFactory.createForClass(CurrentPlan);
export const UserSchema = SchemaFactory.createForClass(User);
