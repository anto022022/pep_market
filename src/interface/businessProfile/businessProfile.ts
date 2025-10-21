import { PaymentTerm } from "src/enum/salesProduct.enum";
import { ProductCategory } from "src/schema/categories/productCategory.schema";
import {
  CountryOfOrigin,
  Currency,
  ProductImage,
} from "src/schema/product/supportSchema";
import { Incoterm } from "../product/productForm.interface";

import { StageStatus } from "../common";

export enum LegalStatus {
  register = "register",
  unregister = "unregister",
  nonprofit = "nonprofit",
}

export interface SourcingDetails {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  legalBusinessName?: string;
  website?: string;
  industry: ProductCategory;
  mainProducts: string[];
}

export enum BusinessTypeSpecific {
  MANUFACTURER = "Manufacturer",
  DISTRIBUTOR = "Distributor / Wholesaler",
  TRADING = "Trading Company",
  RETAILER = "Retailer",
  IMPORTER_EXPORTER = "Importer / Exporter",
}

// export type BusinessType = "register" | "unregister" | "nonprofit";
export interface businessRepresentativeInterface {
  jobTitle?: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phoneNo: string;
}

// Business Profile Stage Enum
export enum BusinessProfileStage {
  BUSINESS_DETAILS = "BusinessDetails",
  COMPANY_REGISTRATION_DETAILS = "CompanyRegistrationDetails",
  TAX_IDENTITY_VERIFICATION = "TaxIdentityVerification",
  FACTORY_WAREHOUSE_DETAILS = "FactoryWarehouseDetails",
  ADDITIONAL = "Additional",
  BRANDING_MEDIA = "BrandingMedia",
  MARKET_LOGISTICS = "MarketLogistics",
  SHIPPING_PAYMENT_TERMS = "ShippingPaymentTerms",
  ADDITIONAL_TRADE_DETAILS = "AdditionalTradeDetails",
}

export const DEFAULT_BUSINESS_STAGE = {
  [BusinessProfileStage.BUSINESS_DETAILS]: StageStatus.COMPLETED,
  [BusinessProfileStage.COMPANY_REGISTRATION_DETAILS]: StageStatus.ACTIVE,
  [BusinessProfileStage.TAX_IDENTITY_VERIFICATION]: StageStatus.ACTIVE,
  [BusinessProfileStage.FACTORY_WAREHOUSE_DETAILS]: StageStatus.ACTIVE,
  [BusinessProfileStage.ADDITIONAL]: StageStatus.ACTIVE,
  [BusinessProfileStage.BRANDING_MEDIA]: StageStatus.PENDING,
  [BusinessProfileStage.MARKET_LOGISTICS]: StageStatus.PENDING,
  [BusinessProfileStage.SHIPPING_PAYMENT_TERMS]: StageStatus.PENDING,
  [BusinessProfileStage.ADDITIONAL_TRADE_DETAILS]: StageStatus.PENDING,
};

// Business Profile Stage Groups
export const BUSINESS_PROFILE_STAGE_GROUPS = [
  [
    BusinessProfileStage.BUSINESS_DETAILS,
    BusinessProfileStage.COMPANY_REGISTRATION_DETAILS,
    BusinessProfileStage.TAX_IDENTITY_VERIFICATION,
    BusinessProfileStage.FACTORY_WAREHOUSE_DETAILS,
    BusinessProfileStage.ADDITIONAL,
  ],
  [BusinessProfileStage.BRANDING_MEDIA],
  [
    BusinessProfileStage.MARKET_LOGISTICS,
    BusinessProfileStage.SHIPPING_PAYMENT_TERMS,
    BusinessProfileStage.ADDITIONAL_TRADE_DETAILS,
  ],
] as const;

export enum ContractManufacturingType {
  OEM_SERVICE = "OEM Service",
  ODM_SERVICE = "ODM Service",
  PRIVATE_LABEL = "Private Label",
  SUB_CONTRACTOR = "Sub-Contractor",
}
export const BUSINESS_PROFILE_REQUIRED_STAGE = [
  BusinessProfileStage.BUSINESS_DETAILS,
  BusinessProfileStage.COMPANY_REGISTRATION_DETAILS,
  BusinessProfileStage.MARKET_LOGISTICS,
  BusinessProfileStage.SHIPPING_PAYMENT_TERMS,
  BusinessProfileStage.FACTORY_WAREHOUSE_DETAILS,
];
export enum EmployeeRange {
  _1_10 = "1_10",
  _11_25 = "11_25",
  _26_50 = "26_50",
  _51_100 = "51_100",
  _101_250 = "101_250",
  _251_500 = "251_500",
  _500_PLUS = "500+",
}

export enum AnnualTurnoverRange {
  BELOW_25_LAKHS = "Below ₹25 Lakhs",
  BETWEEN_25_LAKHS_1_CR = "₹25 Lakhs - ₹1 Crore",
  BETWEEN_1_5_CR = "₹1 - ₹5 Crore",
  BETWEEN_5_10_CR = "₹5 - ₹10 Crore",
  ABOVE_10_CR = "Above ₹10 Crore",
}

export enum AnnualOutputValueRange {
  BELOW_1M = "Less than $1M",
  BETWEEN_1M_10M = "$1M-$10M",
  BETWEEN_10M_50M = "$10M-$50M",
  ABOVE_50M = "Above $50M",
}

export enum WarehouseStorageAreaRange {
  BELOW_1000 = "<1000 sqft",
  BETWEEN_1000_5000 = "1000-5000 sqft",
  BETWEEN_5000_10000 = "5000-10000 sqft",
  BETWEEN_10000_50000 = "10000-50000 sqft",
  ABOVE_50000 = ">50000 sqft",
}

export enum TotalFactorySizeRange {
  BELOW_1000 = "Below 1000 sqm",
  BETWEEN_1000_5000 = "1000-5000 sqm",
  ABOVE_5000 = "Above 5000 sqm",
}

export enum RegistrationType {
  REGISTERED = "Registered",
  UNREGISTERED = "Unregistered",
  NPO = "NPO",
}

export enum NoOfEmployeesEnum {
  RANGE_1_10 = "1_10",
  RANGE_11_25 = "11_25",
  RANGE_26_50 = "26_50",
  RANGE_51_100 = "51_100",
  RANGE_101_250 = "101_250",
  RANGE_251_500 = "251_500",
  RANGE_500_PLUS = "500+",
}

export enum VerifyStatus {
  PENDING = "Pending",
  COMPLETED = "Completed",
  REJECTED = "Rejected",
}

export interface AnnualProductionCapacity {
  product: string;
  quantity: number;
  unit: string;
}

export interface Address {
  addressLine: string;
  state: string;
  city: string;
  pinCode: string;
  country: CountryOfOrigin;
}

export interface BusinessDetails {
  legalBusinessName: string;
  businessName: string;
  legalOwnerName: string;
  businessType: RegistrationType;
  businessTypeSpecific: BusinessTypeSpecific;
  businessAddress: Address;
  mobileNumber: string;
  businessEmail: string;
  industry: ProductCategory;
  yearOfEstablishment?: number;
  noOfEmployees: NoOfEmployeesEnum;
  mainProducts?: string[];
}

export interface CompanyRegistrationDetails {
  companyRegisterNumber?: string;
  msmeNo?: string;
  tradeLicenseNo?: string;
}

export interface TaxVerification {
  gstNo?: string;
  VATNo?: string;
  PANNo?: string;
}

export interface WarehouseDetails {
  contractManufacturing: string[];
}

export class NamedImage {
  name: string;
  image: ProductImage;
}

export class Award extends NamedImage {
  year: number;
}

export class SocialMediaLinksDto {
  facebook?: string;
  youtube?: string;
  instagram?: string;
  linkedin?: string;
}

export class DeliveryTimeEstimateDto {
  value: number;
  unit: "days" | "weeks" | "months";
}

export class MinimumOrderValue {
  currency: Currency;
  value: number;
}

export interface FactoryDivision {
  divisionName: string;
  companyName: string;
  contactName: string;
  phoneNumber: string;
  address: Address;
  googleMapLink?: string;
}

export interface BusinessAdditional {
  shippingAddress: Address;
  annualTurnover: AnnualTurnoverRange;
  website: string;
  totalFactorySize: TotalFactorySizeRange;
  noOfProductionLines?: number;
  annualOutputValue: AnnualOutputValueRange;
  productionFacilities: string;
  annualProductionCapacity: AnnualProductionCapacity;
  warehouseStorageArea: WarehouseStorageAreaRange;
  warehouseCertification?: ProductImage;
  infrastructureImg?: ProductImage;
  infrastructureOverview: string;
  noOfQcStaff: string;
  noOfRdStaff: string;
  factoryDivision: FactoryDivision[];
}

export interface BrandingMediaInfo {
  companyLogo?: ProductImage;
  companyVideo: ProductImage;
  companyVideoLink: string;
  brochures: ProductImage[];
  ownBrands: NamedImage[];
  otherBrands?: NamedImage[];
  awards: Award[];
  certificates?: NamedImage[];
  socialMediaLinks?: SocialMediaLinksDto;
}

export interface MarketLogistics {
  mainMarkets: CountryOfOrigin[];
}

export interface ShippingDetails {
  shippingMethod?: (
    | "Sea"
    | "Air"
    | "Road"
    | "Rail"
    | "Courier"
    | "Buyer-Arranged"
    | "Local-Delivery"
  )[];

  acceptedCurrency?: Currency[];

  paymentMethods?: (
    | "credit"
    | "cash"
    | "cheque"
    | "demandDraft"
    | "paypal"
    | "moneyGram"
    | "westerUnion"
    | "others"
  )[];

  paymentTerms?: PaymentTerm;
}

export interface AdditionalDetails {
  iecNumber?: string;
  iecDoc?: ProductImage;
  exportPercent?: number;
  languageSpoken?: string[];
  nearestPort?: string;
  averageLeadTime?: DeliveryTimeEstimateDto;
  minOrderValue?: MinimumOrderValue;
  deliveryTerms?: Incoterm;
}

export const BusinessProfileProjectionMap: Record<BusinessProfileStage, any> = {
  [BusinessProfileStage.BUSINESS_DETAILS]: {
    legalBusinessName: 1,
    businessName: 1,
    legalOwnerName: 1,
    businessType: 1,
    businessTypeSpecific: 1,
    businessAddress: 1,
    mobileNumber: 1,
    businessEmail: 1,
    industry: 1,
    yearOfEstablishment: 1,
    noOfEmployees: 1,
    mainProducts: 1,
  },
  [BusinessProfileStage.COMPANY_REGISTRATION_DETAILS]: {
    companyRegisterNumber: 1,
    msmeNo: 1,
    tradeLicenseNo: 1,
  },
  [BusinessProfileStage.TAX_IDENTITY_VERIFICATION]: {
    gstNo: 1,
    VATNo: 1,
    PANNo: 1,
  },
  [BusinessProfileStage.FACTORY_WAREHOUSE_DETAILS]: {
    contractManufacturing: 1,
  },
  [BusinessProfileStage.ADDITIONAL]: {
    shippingAddress: 1,
    annualTurnover: 1,
    website: 1,
    totalFactorySize: 1,
    noOfProductionLines: 1,
    annualOutputValue: 1,
    productionFacilities: 1,
    annualProductionCapacity: 1,
    warehouseStorageArea: 1,
    warehouseCertification: 1,
    infrastructureImg: 1,
    infrastructureOverview: 1,
    noOfQcStaff: 1,
    noOfRdStaff: 1,
    factoryDivision: 1,
  },
  [BusinessProfileStage.BRANDING_MEDIA]: {
    companyLogo: 1,
    companyVideo: 1,
    companyVideoLink: 1,
    brochures: 1,
    ownBrands: 1,
    otherBrands: 1,
    awards: 1,
    certificates: 1,
    socialMediaLinks: 1,
  },
  [BusinessProfileStage.MARKET_LOGISTICS]: {
    mainMarkets: 1,
  },
  [BusinessProfileStage.SHIPPING_PAYMENT_TERMS]: {
    shippingMethod: 1,
    acceptedCurrency: 1,
    paymentMethods: 1,
    paymentTerms: 1,
  },
  [BusinessProfileStage.ADDITIONAL_TRADE_DETAILS]: {
    iecNumber: 1,
    iecDoc: 1,
    exportPercent: 1,
    languageSpoken: 1,
    nearestPort: 1,
    averageLeadTime: 1,
    minOrderValue: 1,
    deliveryTerm: 1,
  },
};

export type StageStatusType = "active" | "completed" | "pending";

export type UserType = "seller" | "buyer" | "both";

export interface RegisterStatus {
  businessDetails: StageStatusType;
  businessOperation: StageStatusType;
  contactInformation: StageStatusType;
  businessRepresentative: StageStatusType;
}

export interface UnRegisterStatus {
  businessDetails: StageStatusType;
  businessRepresentative: StageStatusType;
  businessOperation: StageStatusType;
}

export interface BuyerStage {
  businessOperation: StageStatusType;
  sourcingDetails: StageStatusType;
}

export type StageAndBusinessType =
  | {
      onBoardingComplete: boolean;
      userType: "seller" | "both";
      businessType: "register";
      stage: RegisterStatus;
    }
  | {
      onBoardingComplete: boolean;
      userType: "seller" | "both";
      businessType: "unregister";
      stage: UnRegisterStatus;
    }
  | {
      onBoardingComplete: boolean;
      userType: "seller" | "both";
      businessType: "nonprofit";
      stage: RegisterStatus;
    }
  | {
      onBoardingComplete: boolean;
      userType: "buyer";
      businessType: "register" | "unregister" | "nonprofit";
      stage: BuyerStage;
    };

export interface StageTransition {
  next: string | null;
  prev: string | null;
}
export interface OnboardingStageFlow {
  register: {
    businessDetails: StageTransition;
    businessOperation: StageTransition;
    contactInformation: StageTransition;
    businessRepresentative: StageTransition;
  };
  unregister: {
    businessDetails: StageTransition;
    businessRepresentative: StageTransition;
    businessOperation: StageTransition;
  };
  buyerStage: {
    businessOperation: StageTransition;
    sourcingDetails: StageTransition;
  };
}

export interface SourcingDetailsInterface {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  legalBusinessName?: string;
  website?: string;
  industry: ProductCategory;
  mainProducts: string[];
}

export type BusinessType = "register" | "unregister" | "nonprofit";

export interface BusinessLocation {
  name: string;
  code: string;
}
export interface BusinessDetailsInterface {
  businessType: BusinessType;
  businessLocation: BusinessLocation;
}
