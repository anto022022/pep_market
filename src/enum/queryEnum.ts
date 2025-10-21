export enum commonFilterByQueryEnum {
  category = "category._id",
  featureSupplier = "featureSupplier",
  countries = "preferredSourcingCountry",
}

export enum RFQFilterByQueryEnum {
  category = commonFilterByQueryEnum.category,
  featureSupplier = commonFilterByQueryEnum.featureSupplier,
}

export enum ProductFilterByQueryEnum {
  category = commonFilterByQueryEnum.category,
  featureSupplier = commonFilterByQueryEnum.featureSupplier,
  certificates = "businessInfo.supplierBadge",
  countries = "businessInfo.businessLocation.code",
  businessType = "businessInfo.businessTypeSpecific",
}

export enum OfferFilterByQueryEnum {
  featureSupplier = commonFilterByQueryEnum.featureSupplier,
  countries = "countryOfOrigin.code",
  businessType = "businessInfo.businessTypeSpecific",
  offerType = "activeOffer.offerInfo.offerType",
}

export enum SupplierFilterByQueryEnum {
  featureSupplier = commonFilterByQueryEnum.featureSupplier,
  countries = "businessInfo.businessLocation.code",
  certificates = "certificates.name",
  businessType = "businessInfo.businessTypeSpecific",
}
