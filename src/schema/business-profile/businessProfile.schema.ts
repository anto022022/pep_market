// business-profile.schema.ts

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { PaymentTerm } from "src/enum/salesProduct.enum";
import {
  AnnualOutputValueRange,
  AnnualTurnoverRange,
  BusinessTypeSpecific,
  ContractManufacturingType,
  DEFAULT_BUSINESS_STAGE,
  EmployeeRange,
  LegalStatus,
  TotalFactorySizeRange,
  VerifyStatus,
  WarehouseStorageAreaRange,
} from "src/interface/businessProfile/businessProfile";
import {
  Incoterm,
  INCOTERMS,
} from "src/interface/product/productForm.interface";
import { CountryOfOrigin } from "../customer/customer.schema";
import { Category, Currency, ProductImage } from "../product/supportSchema";
import {
  Address,
  AnnualProductionCapacity,
  Award,
  BusinessProfileStage,
  DeliveryTimeEstimate,
  FactoryDivision,
  kybVerification,
  kycVerification,
  MinimumOrderValue,
  NamedImage,
  SocialMediaLinks,
  UboVerification,
} from "./supportSchema";
import { Schema as MongooseSchema } from "mongoose";
import { SupplierBadgeEnum } from "src/enum/userType.enum";

export type BusinessProfileDocument = BusinessProfile & Document;

@Schema({ timestamps: true })
export class BusinessProfile extends Document {
  // Business Details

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
  updatedBy: Types.ObjectId;

  @Prop()
  businessName: string;

  @Prop()
  legalOwnerName: string;

  @Prop({ type: String, enum: Object.values(LegalStatus) })
  businessType: string;

  @Prop()
  mobileNumber: string;

  @Prop({ type: Number })
  yearOfEstablishment: number;

  @Prop({
    type: String,
    enum: Object.values(EmployeeRange),
  })
  noOfEmployees: EmployeeRange;

  @Prop()
  companyRegisterNumber: string;

  @Prop()
  msmeNo: string;

  @Prop()
  tradeLicenseNo: string;

  @Prop()
  gstNo: string;

  @Prop()
  VATNo: string;

  @Prop()
  PANNo: string;

  @Prop({ type: String, enum: Object.values(BusinessTypeSpecific) })
  businessTypeSpecific: string;

  @Prop({ type: Address })
  shippingAddress: Address;

  @Prop({
    type: String,
    enum: Object.values(AnnualTurnoverRange),
  })
  annualTurnover: AnnualTurnoverRange;

  @Prop({
    type: [String],
    enum: Object.values(ContractManufacturingType),
    default: undefined,
  })
  contractManufacturing: ContractManufacturingType[];

  // Factory and warehouse detail bending
  @Prop({
    type: String,
    enum: Object.values(TotalFactorySizeRange),
  })
  totalFactorySize: TotalFactorySizeRange;

  @Prop()
  noOfProductionLines: number;

  @Prop({
    type: String,
    enum: Object.values(AnnualOutputValueRange),
  })
  annualOutputValue: AnnualOutputValueRange;

  @Prop()
  productionFacilities: string;

  @Prop({ type: [AnnualProductionCapacity] })
  annualProductionCapacity: AnnualProductionCapacity[]; // e.g., "Helmet Safety Tags 1000 pieces."

  @Prop({
    type: String,
    enum: Object.values(WarehouseStorageAreaRange),
  })
  warehouseStorageArea: WarehouseStorageAreaRange;

  @Prop({ type: ProductImage })
  warehouseCertification: ProductImage;

  @Prop({ type: [ProductImage], default: undefined })
  infrastructureImg: ProductImage[];

  @Prop()
  infrastructureOverview: string;

  @Prop()
  noOfQcStaff: string;

  @Prop()
  noOfRdStaff: string;

  @Prop({ type: [FactoryDivision], default: undefined })
  factoryDivision: FactoryDivision[];

  @Prop({ type: ProductImage, default: undefined })
  companyLogo: ProductImage;

  @Prop({ type: ProductImage, default: undefined })
  companyVideo: ProductImage;

  @Prop()
  companyVideoLink: string;

  @Prop({ type: [ProductImage], default: undefined })
  brochures: ProductImage[];

  @Prop({ type: [NamedImage], default: undefined })
  ownBrands: NamedImage[];

  @Prop({ type: [NamedImage], default: undefined })
  otherBrands: NamedImage[];

  @Prop({ type: [Award], default: undefined })
  awards: Award[];

  @Prop({ type: [NamedImage], default: undefined })
  certificates: NamedImage[];

  @Prop({ type: SocialMediaLinks, default: undefined })
  socialMediaLinks: SocialMediaLinks;

  @Prop({ type: [CountryOfOrigin], default: undefined })
  mainMarkets: CountryOfOrigin[];

  @Prop({
    type: [String],
    enum: [
      "Sea",
      "Air",
      "Road",
      "Rail",
      "Courier",
      "Buyer-Arranged",
      "Local-Delivery",
    ],
    default: undefined,
  })
  shippingMethod?: string[];

  @Prop({ type: [Currency], default: undefined })
  acceptedCurrency: Currency[];

  @Prop({
    type: [String],
    enum: [
      "credit",
      "cash",
      "cheque",
      "demandDraft",
      "paypal",
      "moneyGram",
      "westerUnion",
      "others",
    ],
    default: undefined,
  })
  paymentMethods?: string[];

  @Prop()
  otherPaymentMethod?: string;

  @Prop({ enum: PaymentTerm })
  paymentTerms?: PaymentTerm;

  @Prop()
  iecNumber: string;

  @Prop({ type: ProductImage })
  iecDoc: ProductImage;

  @Prop({ type: Number })
  exportPercent: number;

  @Prop({ type: [String], default: undefined })
  languageSpoken: string[];

  @Prop()
  nearestPort: string;

  @Prop({ type: DeliveryTimeEstimate })
  averageLeadTime: DeliveryTimeEstimate;

  @Prop({ type: MinimumOrderValue })
  minOrderValue: MinimumOrderValue;

  @Prop({
    type: [String],
    enum: INCOTERMS,
    default: undefined,
  })
  deliveryTerm: Incoterm[];

  @Prop({
    type: BusinessProfileStage,
    required: true,
    default: DEFAULT_BUSINESS_STAGE,
  })
  stageStatus: BusinessProfileStage;

  //Onboarding schema

  // Business Details step
  @Prop({ type: CountryOfOrigin })
  businessLocation: CountryOfOrigin;

  //Business Operation step
  @Prop()
  legalBusinessName: string;

  @Prop({ type: [Category], default: undefined })
  industry: Category[];

  @Prop()
  website: string;

  @Prop()
  productServiceDescription: string;

  @Prop()
  productBrief: string;

  //Contact information step
  @Prop()
  businessPhoneNo: string;

  @Prop()
  businessEmail: string;

  @Prop({ type: Address })
  businessAddress: Address;

  //Sourcing Details step
  @Prop({ type: [String], default: undefined })
  mainProducts: string[];

  @Prop({ type: kycVerification })
  kycVerification: kycVerification;
  @Prop({ type: kybVerification })
  kybVerification: kybVerification;
  @Prop({ type: UboVerification })
  uboVerification: UboVerification[];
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
  @Prop({
    enum: VerifyStatus,
    default: VerifyStatus.PENDING,
    comment: "Current verification status",
  })
  BusinessVerifyStatus: VerifyStatus;
  @Prop({
    type: MongooseSchema.Types.Mixed,
    comment: "Response/result from verification service",
  })
  BusinessVerifyResult: any[];

  //new
  @Prop({
    type: String,
    enum: Object.values(SupplierBadgeEnum),
    required: false,
  })
  supplierBadge: SupplierBadgeEnum;
}

export const BusinessProfileSchema =
  SchemaFactory.createForClass(BusinessProfile);

BusinessProfileSchema.index({ createdBy: 1 });
