import { Prop } from "@nestjs/mongoose";
import { Schema as MongooseSchema } from "mongoose";
import { VerifyStatus } from "src/interface/businessProfile/businessProfile";
import { StageStatus } from "src/interface/common";
import {
  CountryOfOrigin,
  Currency,
  ProductImage,
} from "../product/supportSchema";

export class Address {
  @Prop()
  addressLine: string;

  @Prop()
  city: string;

  @Prop()
  state: string;

  @Prop()
  pincode: string;

  @Prop({ type: CountryOfOrigin })
  country: CountryOfOrigin;
}

export class AnnualProductionCapacity {
  @Prop()
  product: string;

  @Prop({ type: Number })
  quantity: number;

  @Prop()
  unit: string;
}

export class NamedImage {
  @Prop({ required: true })
  name: string;

  @Prop({ type: ProductImage, required: true })
  image: ProductImage;
}

export class Award extends NamedImage {
  @Prop({ type: Number, required: true })
  year: number;
}

export class FactoryDivision {
  @Prop()
  divisionName: string;

  @Prop()
  companyName: string;

  @Prop()
  contactName: string;

  @Prop()
  phoneNumber: string;

  @Prop()
  address: Address;

  @Prop()
  googleMapLink: string;
}

export class SocialMediaLinks {
  @Prop()
  facebook?: string;

  @Prop()
  youtube?: string;

  @Prop()
  instagram?: string;

  @Prop()
  linkedin?: string;
}

export class DeliveryTimeEstimate {
  @Prop({ type: Number })
  value: number;

  @Prop({ enum: ["days", "weeks", "months"] })
  unit: string;
}

export class MinimumOrderValue {
  @Prop({ type: Currency })
  currency: Currency;

  @Prop({ type: Number })
  value: number;
}

export class BusinessProfileStage {
  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.COMPLETED,
  })
  BusinessDetails: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.ACTIVE,
  })
  CompanyRegistrationDetails: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.ACTIVE,
  })
  TaxIdentityVerification: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.ACTIVE,
  })
  FactoryWarehouseDetails: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.ACTIVE,
  })
  Additional: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.PENDING,
  })
  BrandingMedia: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.PENDING,
  })
  MarketLogistics: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.PENDING,
  })
  ShippingPaymentTerms: string;

  @Prop({
    type: String,
    enum: StageStatus,
    default: StageStatus.PENDING,
  })
  AdditionalTradeDetails: string;
}

export class VerifyDocument {
  @Prop({
    required: true,
    comment: "Type of document provided for verification (e.g., Passport)",
  })
  documentType: string;

  @Prop({
    required: true,
    type: ProductImage,
    comment: "The uploaded document object",
  })
  document: ProductImage;

  @Prop({
    enum: VerifyStatus,
    default: VerifyStatus.PENDING,
    comment: "Current verification status",
  })
  status: VerifyStatus;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    comment: "Response/result from verification service",
  })
  result: any[];
}

export class userInfo {
  @Prop({ required: true, comment: "Full legal name of the user" })
  name: string;

  @Prop({ required: true, comment: "Date of birth" })
  dateOfBirth: Date;

  @Prop({ required: true, comment: "Nationality of the user" })
  nationality: string;

  @Prop({ required: true, comment: "Country of residence" })
  country: string;

  @Prop({ required: true, comment: "Street address" })
  streetAddress: string;

  @Prop({ comment: "Apartment or unit number" })
  apartmentUnit?: string;

  @Prop({ required: true, comment: "City of residence" })
  city: string;

  @Prop({ required: true, comment: "Postal or ZIP code" })
  postalCode: string;

  @Prop({
    required: true,
    min: 0,
    max: 100,
    comment: "Ownership percentage in the business",
  })
  ownershipPercentage: number;

  @Prop({
    type: VerifyDocument,
    comment: "Identity verification document and result",
  })
  identityVerification: VerifyDocument;

  @Prop({
    required: true,
    comment: "Role or relationship with the business entity",
  })
  relationshipWithEntity: string;

  @Prop({ required: true, comment: "Tax Identification Number (e.g., PAN)" })
  taxIdentificationNumber: string;
}

export class kycVerification {
  @Prop({
    type: VerifyDocument,
    comment: "Document for identity verification",
  })
  identityVerification: VerifyDocument;

  @Prop({
    type: VerifyDocument,
    comment: "Document for address verification",
  })
  addressVerification: VerifyDocument;
}
export class kybVerification {
  @Prop({
    type: VerifyDocument,
    comment: "Business registration certificate",
  })
  businessRegistration: VerifyDocument;

  @Prop({ type: VerifyDocument, comment: "Tax ID verification document" })
  taxIdVerification: VerifyDocument;

  @Prop({ type: VerifyDocument, comment: "Proof of business address" })
  businessAddressProof: VerifyDocument;
}

export class UboVerification {
  @Prop({ comment: "Name of the UBO (Ultimate Beneficial Owner)" })
  name: string;

  @Prop({ comment: "Email address of the UBO" })
  email: string;

  @Prop({ comment: "Shareholding percentage of the UBO" })
  shareHold: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    comment: "Id Shareholding percentage of the UBO",
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ type: userInfo, comment: "Detailed information about the UBO" })
  userInfo: userInfo;

  @Prop({
    enum: VerifyStatus,
    default: VerifyStatus.PENDING,
    comment: "Current verification status",
  })
  kycStatus: VerifyStatus;
  @Prop({
    type: MongooseSchema.Types.Mixed,
    comment: "Response/result from verification service",
  })
  kycResult: any[];

  @Prop()
  kycReferenceId: string;
  @Prop({
    enum: VerifyStatus,
    default: VerifyStatus.PENDING,
    comment: "Current verification status",
  })
  IdentityVerifyStatus: VerifyStatus;
  @Prop({
    type: MongooseSchema.Types.Mixed,
    comment: "Response/result from verification service",
  })
  IdentityVerifyResult: any[];
}
