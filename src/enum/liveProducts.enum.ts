export enum ProductSpecificSortEnum {
  mostViewed = "mostViewed",
  recentlyListed = "recentlyListed",
  topExport = "topExport",
  newlyAdded = "newlyAdded",
  priceDrop = "priceDrop",
  mostInquired = "mostInquired",
}

export type ProductSpecificSortTypes = `${ProductSpecificSortEnum}`;

export enum SupplierSpecificSortEnum {
  highlyEngaged = "highlyEngaged",
  recentlyAdded = "recentlyAdded",
  mostRecommended = "mostRecommended",
  topManufacturer = "topManufacturer",
}

export type SupplierSpecificSortTypes = `${SupplierSpecificSortEnum}`;

export enum OfferSpecificSortEnum {
  highToLow = "highToLow",
  lowToHigh = "lowToHigh",
  recommended = "recommended",
}

export enum RfqSpecificSortEnum {
  price = "price",
  datePosted = "datePosted",
  moq = "moq",
}

export enum RFQCategoryTypeEnum {
  sc = "subCategory",
  pc = "productCategory"
};
