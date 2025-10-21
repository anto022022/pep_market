export interface FetchList {
  sort_by?: string;
  order?: number;
  search?: string;
  page?: number;
  limit?: number;
  isArchived?: string;
  status?: string;
  type?: string;
  isDraft?: string;
}
export enum CustomerLifeCycle {
  LEAD = "lead",
  CUSTOMER = "customer",
  HIGH_VALUE_CUSTOMER = "highValueCustomer",
  BULK_BUYER = "bulkBuyer",
}

export enum CustomerStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export enum CustomerSource {
  OFFLINE = "Offline",
  SOCIAL_MEDIA = "Social Media",
  WEBSITE = "Website",
  EMAIL = "Email",
  PHONE = "Phone",
  CHAT = "Chat",
  OTHER = "Other",
  TRADE_SHOW = "Trade Show",
  PEPAGORA = "Pepagora",
}

export enum CustomerType {
  USER = "user",
  CONTACT = "contact",
}
export interface FetchContactsList extends FetchList {
  lifeCycle?: string;
  source?: string;
  type?: CustomerType;
}

// Response type for getConnectDetails API

export interface CustomerDetails {//details
  customerId: string;
  customer: CustomerInfo;
  responses: CustomerResponses;
  company: CompanyInfo;
}

export interface CountryOfOrigin {
  name: string;
  code: string;
}

export interface CustomerInfo {
  contactName: string;
  email: string;
  phoneNo: string;
  jobTitle: string;
  companyName: string;
  country: CountryOfOrigin;
  whatsAppNo: string;
  lifeCycle: string;
  source: string;
  status: string;
}

export interface CustomerResponses {
  leads: string[];
  quoteIds: string[];
  threadIds: string[];
}

export interface CompanyInfo {
  businessName: string;
  industry: string;
  website: string;
  productServiceDescription: string;
  phoneNo: string;
  email: string;
  businessAddress: BusinessAddressInfo;
}


export interface BusinessAddressInfo {
  street: string;
  city: string;
  state: string;
  zip: string;
}