import { PipelineStage, Types } from "mongoose";
import {
  OfferSpecificSortEnum,
  ProductSpecificSortEnum,
  ProductSpecificSortTypes,
  SupplierSpecificSortEnum,
  SupplierSpecificSortTypes,
} from "src/enum/liveProducts.enum";
import {
  OfferFilterByQueryEnum,
  ProductFilterByQueryEnum,
  SupplierFilterByQueryEnum,
} from "src/enum/queryEnum";
import {
  ProductCategoryListPipelineParams,
  ProductCategoryListPipelineResult,
  ProductListPipelineParams,
  ProductListPipelineResult,
  productSearchListPipelineParams,
  SupplierListPipelineParams,
  SupplierListPipelineResult,
} from "src/interface/queryPipeInterface";
import {
  decodeStructureQueryParams,
  queryBuilder,
} from "src/utility/queryBuilder";

const userLookup: PipelineStage[] = [
  {
    $lookup: {
      from: "users",
      localField: "createdBy",
      foreignField: "_id",
      as: "userInfo",
    },
  },
  {
    $unwind: {
      path: "$userInfo",
      preserveNullAndEmptyArrays: true,
    },
  },
];

const businessLookup: PipelineStage[] = [
  {
    $lookup: {
      from: "businessprofiles",
      localField: "businessOf",
      foreignField: "_id",
      as: "businessInfo",
    },
  },
  {
    $unwind: {
      path: "$businessInfo",
      preserveNullAndEmptyArrays: true,
    },
  },
];

export function ProductListPipeLine({
  query,
  skip,
  limitNumber,
}: ProductListPipelineParams): ProductListPipelineResult {
  const project = {
    $project: {
      _id: 1,
      productName: 1,
      businessOf: 1,
      activeOffer: 1,
      pricing: 1,
      productImage: 1,
      category: 1,
      subCategory: 1,
      views: 1,
      inquiries: 1,
      wishList: 1,
      currency: 1,
      productionLeadTime: 1,
      dispatchLeadTime: 1,
      stockAvailability: 1,
      minOrderQuantity: 1,
      liveUrl: 1,
      moqUnit: 1,
      brandName: 1,
      countryOfOrigin: 1,
      analytics: 1,
      isVariantAvailable: {
        $cond: [
          {
            $anyElementTrue: {
              $map: {
                input: { $ifNull: ["$variants", []] },
                as: "variant",
                in: "$$variant.isAvailable",
              },
            },
          },
          true,
          false,
        ],
      },
      businessInfo: {
        years: {
          $cond: [
            { $ifNull: ["$businessInfo.yearOfEstablishment", false] },
            {
              $subtract: [
                { $year: "$$NOW" },
                "$businessInfo.yearOfEstablishment",
              ],
            },
            "$$REMOVE",
          ],
        },
        kycVerified: {
          $cond: [
            { $eq: ["$businessInfo.kycStatus", "Completed"] },
            true,
            false,
          ],
        },
        kybVerification: {
          $cond: [
            { $eq: ["$businessInfo.BusinessVerifyStatus", "Completed"] },
            true,
            false,
          ],
        },
        uboVerification: {
          $cond: [
            {
              $and: [
                {
                  $gt: [
                    {
                      $size: { $ifNull: ["$businessInfo.uboVerification", []] },
                    },
                    0,
                  ],
                },
                {
                  $allElementsTrue: {
                    $map: {
                      input: { $ifNull: ["$businessInfo.uboVerification", []] },
                      as: "ubo",
                      in: { $eq: ["$$ubo.IdentityVerifyStatus", "Completed"] },
                    },
                  },
                },
              ],
            },
            true,
            false,
          ],
        },
        businessType: "$businessInfo.businessType",
        businessName: "$businessInfo.businessName",
        businessLocation: "$businessInfo.businessLocation",
      },
    },
  };

  //Category filter
  const globalMatch: PipelineStage.Match = {
    $match: {},
  };
  let categoryIdArray: Array<string> =
    query?.category_id && decodeStructureQueryParams(query?.category_id ?? "");
  if (categoryIdArray && categoryIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "category.uniqueId": { $in: categoryIdArray },
    };
  }
  let subCategoryIdArray: Array<string> =
    query?.subcategory_id &&
    decodeStructureQueryParams(query?.subcategory_id ?? "");
  if (subCategoryIdArray && subCategoryIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "subCategory.uniqueId": { $in: subCategoryIdArray },
    };
  }
  let productCatIdArray: Array<string> =
    query?.productCategory_id &&
    decodeStructureQueryParams(query?.productCategory_id ?? "");
  if (productCatIdArray && productCatIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "productCategory.uniqueId": { $in: productCatIdArray },
    };
  }

  //filter query
  let filterByQuery =
    query?.filterBy && decodeStructureQueryParams(query?.filterBy ?? "");

  let filterByPipeline: PipelineStage[] = [];

  if (filterByQuery) {
    let preparedFilterQuery = queryBuilder(
      ProductFilterByQueryEnum,
      filterByQuery
    );
    filterByPipeline =
      preparedFilterQuery.length > 0 ? preparedFilterQuery : [];
  }

  //Regex search
  const regexMatch: PipelineStage.Match = {
    $match: {},
  };

  const escapeRegex = (str: string) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  if (query?.productSearch) {
    const search = escapeRegex(query.productSearch || "");
    regexMatch.$match = {
      $or: [
        { productName: { $regex: search, $options: "i" } },
        // { productDescription: { $regex: search, $options: "i" } },
        { productKeyword: { $elemMatch: { $regex: search, $options: "i" } } },
      ],
    };
  }

  //sort
  let sort: PipelineStage.Sort = { $sort: {} };

  const sortMatch: PipelineStage.Match = {
    $match: {},
  };

  if (
    query?.specificSort &&
    query.specificSort === ProductSpecificSortEnum.topExport
  ) {
    sortMatch.$match = {
      ...sortMatch.$match,
      internationalShipping: "yes",
    };
  }

  const sortOptions: Record<
    ProductSpecificSortTypes,
    PipelineStage.Sort["$sort"]
  > = {
    newlyAdded: { createdAt: -1 },
    recentlyListed: { createdAt: -1 },
    priceDrop: { "activeOffer.offerInfo.discountPercent": -1 },
    mostViewed: { "analytics.views": -1 },
    mostInquired: { inquiries: -1 },
    topExport: {},
  };

  sort = {
    $sort: {
      ...sort.$sort,
      ...(query?.specificSort && sortOptions[query.specificSort]
        ? sortOptions[query.specificSort]
        : { createdAt: -1 }),
    },
  };

  //Exclude document
  const similarNEMatch: PipelineStage.Match = {
    $match: {},
  };
  if (query?.similarTo) {
    similarNEMatch.$match = { uniqueId: { $ne: query.similarTo } };
  }

  //More Products From Supplier
  const moreProductsMatch: PipelineStage.Match = {
    $match: {},
  };

  if (query?.productOf) {
    moreProductsMatch.$match = {
      businessOf: { $eq: new Types.ObjectId(query.productOf) },
    };
  }

  console.log("Products Match:", moreProductsMatch);
  //export data and total count
  const dataQuery = [
    ...(Object.keys(globalMatch.$match).length > 0 ? [globalMatch] : []),
    ...(Object.keys(similarNEMatch.$match).length > 0 ? [similarNEMatch] : []),
    ...(Object.keys(regexMatch.$match).length > 0 ? [regexMatch] : []),
    ...(Object.keys(sort.$sort).length > 0 ? [sort] : []),
    ...businessLookup,
    ...(Object.keys(sortMatch.$match).length > 0 ? [sortMatch] : []),
    ...(Object.keys(moreProductsMatch.$match).length > 0
      ? [moreProductsMatch]
      : []),
    ...filterByPipeline,
    project,
    { $skip: skip },
    { $limit: limitNumber },
  ];

  const countPipeline: PipelineStage[] = [
    ...(Object.keys(globalMatch.$match).length > 0 ? [globalMatch] : []),
    ...(Object.keys(regexMatch.$match).length > 0 ? [regexMatch] : []),
    ...filterByPipeline,
    { $count: "count" },
  ];

  return { dataQuery: dataQuery, countPipeline: countPipeline };
}

export function SupplierListPipeLine({
  query,
  skip,
  limitNumber,
}: SupplierListPipelineParams): SupplierListPipelineResult {
  //Category filter
  const globalMatch: PipelineStage.Match = {
    $match: {},
  };

  let categoryIdArray: Array<string> =
    query?.category_id && decodeStructureQueryParams(query?.category_id ?? "");
  if (categoryIdArray && categoryIdArray.length > 0) {
    globalMatch.$match = { "category.uniqueId": { $in: categoryIdArray } };
  }
  let subCategoryIdArray: Array<string> =
    query?.subcategory_id &&
    decodeStructureQueryParams(query?.subcategory_id ?? "");
  if (subCategoryIdArray && subCategoryIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "subCategory.uniqueId": { $in: subCategoryIdArray },
    };
  }
  let productCatIdArray: Array<string> =
    query?.productCategory_id &&
    decodeStructureQueryParams(query?.productCategory_id ?? "");
  if (productCatIdArray && productCatIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "productCategory.uniqueId": { $in: productCatIdArray },
    };
  }

  // filters query
  let filterByQuery =
    query?.filterBy && decodeStructureQueryParams(query?.filterBy ?? "");
  let filterByPipeline: PipelineStage[] = [];

  if (filterByQuery) {
    let preparedFilterQuery = queryBuilder(
      SupplierFilterByQueryEnum,
      filterByQuery
    );
    filterByPipeline =
      preparedFilterQuery.length > 0 ? preparedFilterQuery : [];
  }

  //supplier grouping
  const groupQuery: PipelineStage[] = [
    {
      $group: {
        _id: "$businessInfo._id",
        businessInfo: {
          $first: "$businessInfo",
        },
        catalogInfo: {
          $first: "$catalogInfo",
        },
        documents: {
          $push: "$$ROOT",
        },
        ...(query?.specificSort &&
        query.specificSort === SupplierSpecificSortEnum.highlyEngaged
          ? { viewCount: { $sum: { $ifNull: ["$analytics.views", 0] } } }
          : {}),
      },
    },
  ];

  // const groupQuery: PipelineStage[] = [
  //   {
  //     $group: {
  //       _id: "$businessInfo._id",
  //       catalogInfo: { $first: "$catalogInfo" },
  //       businessInfo: { $first: "$businessInfo" },
  //       viewCount: { $sum: { $ifNull: ["$analytics.views", 0] } },
  //       products: {
  //         $push: {
  //           productName: "$productName",
  //           image: { $arrayElemAt: ["$productImage", 0] },
  //         },
  //       },
  //     },
  //   },
  // ];

  const project: PipelineStage[] = [
    {
      $project: {
        _id: 1,
        viewCount: 1,
        businessCreationDate: "$businessInfo.createdAt",
        countryCode: "$businessInfo.businessLocation.code",
        topManufacture: "$businessInfo.topManufacture",
        supplierActivity: "$businessInfo.supplierActivity",
        verification: "$businessInfo.verification",
        years: {
          $cond: [
            {
              $ifNull: ["$businessInfo.yearOfEstablishment", false],
            },
            {
              $subtract: [
                {
                  $year: "$$NOW",
                },
                "$businessInfo.yearOfEstablishment",
              ],
            },
            "$$REMOVE",
          ],
        },
        kycVerified: {
          $cond: [
            {
              $eq: ["$businessInfo.kycStatus", "Completed"],
            },
            true,
            false,
          ],
        },
        kybVerification: {
          $cond: [
            {
              $eq: ["$businessInfo.BusinessVerifyStatus", "Completed"],
            },
            true,
            false,
          ],
        },
        uboVerification: {
          $cond: [
            {
              $and: [
                {
                  $gt: [
                    {
                      $size: {
                        $ifNull: ["$businessInfo.uboVerification", []],
                      },
                    },
                    0,
                  ],
                },
                {
                  $allElementsTrue: {
                    $map: {
                      input: {
                        $ifNull: ["$businessInfo.uboVerification", []],
                      },
                      as: "ubo",
                      in: {
                        $eq: ["$$ubo.IdentityVerifyStatus", "Completed"],
                      },
                    },
                  },
                },
              ],
            },
            true,
            false,
          ],
        },
        companyLogo: "$businessInfo.companyLogo",
        subDomain: "$catalogInfo.subDomain",
        isCatalogPublished: "$catalogInfo.isCatalogPublished",
        businessType: "$businessInfo.businessType",
        businessTypeSpecific: "$businessInfo.businessTypeSpecific",
        businessName: "$businessInfo.businessName",
        businessLocation: "$businessInfo.businessLocation",
        mainProducts: "$businessInfo.mainProducts",
        contractManufacturing: "$businessInfo.contractManufacturing",
        mainMarkets: "$businessInfo.mainMarkets",
        noOfEmployees: "$businessInfo.noOfEmployees",
        topProducts: [
          {
            productName: {
              $arrayElemAt: ["$documents.productName", 0],
            },
            image: {
              $arrayElemAt: [
                {
                  $arrayElemAt: ["$documents.productImage", 0],
                },
                0,
              ],
            },
          },
          {
            productName: {
              $arrayElemAt: ["$documents.productName", 1],
            },
            image: {
              $arrayElemAt: [
                {
                  $arrayElemAt: ["$documents.productImage", 1],
                },
                0,
              ],
            },
          },
          {
            productName: {
              $arrayElemAt: ["$documents.productName", 2],
            },
            image: {
              $arrayElemAt: [
                {
                  $arrayElemAt: ["$documents.productImage", 2],
                },
                0,
              ],
            },
          },
        ],
      },
    },
  ];

  // Sort Query
  let sort: PipelineStage.Sort = { $sort: {} };

  // const sortMatch: PipelineStage.Match = {
  //   $match: {},
  // };

  const sortOptions: Record<
    SupplierSpecificSortTypes,
    PipelineStage.Sort["$sort"]
  > = {
    recentlyAdded: { businessCreationDate: -1 },
    highlyEngaged: { viewCount: -1 },
    mostRecommended: {},
    topManufacturer: {},
  };

  sort = {
    $sort: {
      ...sort.$sort,
      ...(query?.specificSort && sortOptions[query.specificSort]
        ? sortOptions[query.specificSort]
        : { createdAt: -1 }),
    },
  };

  //product search
  const regexMatch: PipelineStage.Match = {
    $match: {},
  };

  const escapeRegex = (str: string) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  if (query?.productSearch) {
    const search = escapeRegex(query.productSearch || "");
    regexMatch.$match = {
      $or: [
        { productName: { $regex: search, $options: "i" } },
        // { productDescription: { $regex: search, $options: "i" } },
        { productKeyword: { $elemMatch: { $regex: search, $options: "i" } } },
      ],
    };
  }

  // return [
  //       ...(Object.keys(sort.$sort).length > 0 ? [sort] : []),
  //   ...(Object.keys(globalMatch.$match).length > 0 ? [globalMatch] : []),
  //   ...(Object.keys(regexMatch.$match).length > 0 ? [regexMatch] : []),
  //   ...businessLookup,
  //   {
  //     $lookup: {
  //       from: "catalog_datas",
  //       localField: "createdBy",
  //       foreignField: "createdBy",
  //       as: "catalogInfo",
  //     },
  //   },
  //   {
  //     $unwind: {
  //       path: "$catalogInfo",
  //       preserveNullAndEmptyArrays: false,
  //     },
  //   },
  //   ...groupQuery,
  //   ...filterByPipeline,
  //   ...project,
  //   {
  //     $facet: {
  //       paginatedResults: [{ $skip: skip }, { $limit: limitNumber }],
  //       totalCount: [{ $count: "count" }],
  //     },
  //   },
  // ];

  const commonQuery = [
    ...(Object.keys(globalMatch.$match).length > 0 ? [globalMatch] : []),
    ...(Object.keys(regexMatch.$match).length > 0 ? [regexMatch] : []),
    ...businessLookup,
    {
      $lookup: {
        from: "catalog_datas",
        localField: "createdBy",
        foreignField: "createdBy",
        as: "catalogInfo",
      },
    },
    {
      $unwind: {
        path: "$catalogInfo",
        preserveNullAndEmptyArrays: false,
      },
    },
    ...groupQuery,
    ...filterByPipeline,
  ];

  const dataQuery = [
    ...(Object.keys(sort.$sort).length > 0 ? [sort] : []),
    ...commonQuery,
    ...project,
    { $skip: skip },
    { $limit: limitNumber },
  ];

  const countPipeline: PipelineStage[] = [...commonQuery, { $count: "count" }];

  return { dataQuery: dataQuery, countPipeline: countPipeline };
}

export function SearchProductListPipeLine({
  query,
  skip = 0,
  limitNumber = 20,
}: productSearchListPipelineParams): {
  pipeline: PipelineStage[];
  countPipeline: PipelineStage[];
} {
  const rawSearch = query?.search ?? "";
  const searchTerm = rawSearch.trim();
  const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const nameRegex = searchTerm ? `\\b${escaped}.*` : "";
  const descRegex = searchTerm ? `\\b${escaped}.*` : "";
  const keywordRegex = searchTerm ? `^${escaped}$` : "";

  const projectStage: PipelineStage.Project = {
    $project: {
      productName: 1,
      productImage: 1,
      category: 1,
      subCategory: 1,
      liveUrl: 1,
      uniqueId: 1,
      views: 1,
      inquiries: 1,
      wishList: 1,
      updatedAt: 1,
      score: 1,
    },
  };

  // Filter products based on search
  const matchStage: PipelineStage.Match = {
    $match: {
      $or: [
        { productName: { $regex: nameRegex, $options: "i" } },
        { productDescription: { $regex: descRegex, $options: "i" } },
        {
          productKeyword: {
            $elemMatch: { $regex: keywordRegex, $options: "i" },
          },
        },
      ],
    },
  };

  const scoreStage: PipelineStage = {
    $addFields: {
      score: {
        $switch: {
          branches: [
            {
              case: {
                $eq: [
                  { $toLower: "$productName" },
                  searchTerm ? searchTerm.toLowerCase() : "",
                ],
              },
              then: 100,
            },
            {
              case: {
                $regexMatch: {
                  input: "$productName",
                  regex: `\\b${escaped}`,
                  options: "i",
                },
              },
              then: 60,
            },
            {
              case: {
                $gt: [
                  {
                    $size: {
                      $filter: {
                        input: { $ifNull: ["$productKeyword", []] },
                        as: "kw",
                        cond: {
                          $regexMatch: {
                            input: "$$kw",
                            regex: `^${escaped}$`,
                            options: "i",
                          },
                        },
                      },
                    },
                  },
                  0,
                ],
              },
              then: 40,
            },
            {
              case: {
                $regexMatch: {
                  input: "$productDescription",
                  regex: `\\b${escaped}`,
                  options: "i",
                },
              },
              then: 20,
            },
          ],
          default: 0,
        },
      },
    },
  };

  const sortByScoreStage: PipelineStage.Sort = {
    $sort: { score: -1, updatedAt: -1 },
  };

  const removeScoreProject: PipelineStage.Project = {
    $project: { score: 0 },
  };

  const pipeline: PipelineStage[] = [
    matchStage,
    scoreStage,
    sortByScoreStage,
    removeScoreProject,
    projectStage,
    { $skip: skip ?? 0 },
    { $limit: limitNumber ?? 20 },
  ];

  const countPipeline: PipelineStage[] = [matchStage, { $count: "total" }];

  return { pipeline, countPipeline };
}

export function OfferListPipeLine({
  query,
  skip,
  limitNumber,
}: ProductListPipelineParams): PipelineStage[] {
  const project: PipelineStage.Project = {
    $project: {
      _id: 1,
      productName: 1,
      activeOffer: 1,
      pricing: 1,
      productImage: 1,
      category: 1,
      subCategory: 1,
      views: 1,
      inquiries: 1,
      wishList: 1,
      currency: 1,
      minOrderQuantity: 1,
      moqUnit: 1,
      liveUrl: 1,
      createdAt: 1,
      businessInfo: {
        years: {
          $cond: [
            { $ifNull: ["$businessInfo.yearOfEstablishment", false] },
            {
              $subtract: [
                { $year: "$$NOW" },
                "$businessInfo.yearOfEstablishment",
              ],
            },
            "$$REMOVE",
          ],
        },
        kycVerified: {
          $cond: [
            { $eq: ["$businessInfo.kycStatus", "Completed"] },
            true,
            false,
          ],
        },
        kybVerification: {
          $cond: [
            { $eq: ["$businessInfo.BusinessVerifyStatus", "Completed"] },
            true,
            false,
          ],
        },
        uboVerification: {
          $cond: [
            {
              $and: [
                {
                  $gt: [
                    {
                      $size: { $ifNull: ["$businessInfo.uboVerification", []] },
                    },
                    0,
                  ],
                },
                {
                  $allElementsTrue: {
                    $map: {
                      input: { $ifNull: ["$businessInfo.uboVerification", []] },
                      as: "ubo",
                      in: { $eq: ["$$ubo.IdentityVerifyStatus", "Completed"] },
                    },
                  },
                },
              ],
            },
            true,
            false,
          ],
        },
        businessType: "$businessInfo.businessType",
        businessName: "$businessInfo.businessName",
        businessLocation: "$businessInfo.businessLocation",
      },
    },
  };
  const globalMatch: PipelineStage.Match = {
    $match: {
      "activeOffer.validOffer": true,
      "activeOffer.isApproved": true,
      "activeOffer.expires": { $gt: new Date() },
    },
  };

  let filterByQuery =
    query?.filterBy && decodeStructureQueryParams(query?.filterBy ?? "");

  let filterByPipeline: PipelineStage[] = [];

  if (filterByQuery) {
    let preparedFilterQuery = queryBuilder(
      OfferFilterByQueryEnum,
      filterByQuery
    );
    filterByPipeline =
      preparedFilterQuery.length > 0 ? preparedFilterQuery : [];
  }

  let categoryIdArray: Array<string> =
    query?.category_id && decodeStructureQueryParams(query?.category_id ?? "");
  if (categoryIdArray && categoryIdArray.length > 0) {
    globalMatch.$match = {
      ...globalMatch.$match,
      "category.uniqueId": { $in: categoryIdArray },
    };
  }

  let sort: PipelineStage.Sort = { $sort: {} };

  const sortOptions: Record<
    OfferSpecificSortEnum,
    PipelineStage.Sort["$sort"]
  > = {
    highToLow: { "activeOffer.offerInfo.discountPercent": -1 },
    lowToHigh: { "activeOffer.offerInfo.discountPercent": 1 },
    recommended: {},
  };

  sort = {
    $sort: {
      ...sort.$sort,
      ...(query?.specificSort && sortOptions[query.specificSort]
        ? sortOptions[query.specificSort]
        : { createdAt: -1 }),
    },
  };

  return [
    globalMatch,
    ...filterByPipeline,
    project,
    ...(Object.keys(sort.$sort).length > 0 ? [sort] : []),
    {
      $facet: {
        paginatedResults: [{ $skip: skip }, { $limit: limitNumber }],
        totalCount: [{ $count: "count" }],
      },
    },
  ];
}

export function buildProductDetailPipeline(
  productId: string | Types.ObjectId
): PipelineStage[] {
  return [
    {
      $match: {
        uniqueId: productId,
      },
    },
    {
      $lookup: {
        from: "salesproductgroups",
        localField: "productGroup",
        foreignField: "_id",
        as: "productGroup",
      },
    },
    {
      $unwind: {
        path: "$productGroup",
        preserveNullAndEmptyArrays: true,
      },
    },
    // {
    //   $lookup: {
    //     from: "users",
    //     localField: "createdBy",
    //     foreignField: "_id",
    //     as: "userInfo",
    //   },
    // },
    // {
    //   $unwind: {
    //     path: "$userInfo",
    //     preserveNullAndEmptyArrays: true,
    //   },
    // },
    {
      $lookup: {
        from: "businessprofiles",
        localField: "businessOf",
        foreignField: "_id",
        as: "businessInfo",
      },
    },
    {
      $unwind: {
        path: "$businessInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "catalog_datas",
        localField: "createdBy",
        foreignField: "createdBy",
        as: "catalogInfo",
      },
    },
    {
      $unwind: {
        path: "$catalogInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        productImage: 1,
        businessOf: 1,
        productGroup: "$productGroup.groupName",
        attributes: 1,
        currency: 1,
        category: 1,
        productDescription: 1,
        productName: 1,
        subCategory: 1,
        productCategory: 1,
        productKeyword: 1,
        skuCode: 1,
        pricing: 1,
        minOrderQuantity: 1,
        moqUnit: 1,
        productBrochure: 1,
        productApplications: 1,
        variantAttributes: 1,
        detailedDescription: 1,
        variants: 1,
        productionCapacity: 1,
        stockAvailability: 1,
        countryOfOrigin: 1,
        paymentMethods: 1,
        shippingType: 1,
        shippingMethod: 1,
        deliveryTime: 1,
        portOfDispatch: 1,
        packagingDetails: 1,
        additionalInfo: 1,
        faqs: 1,
        productStage: 1,
        // productionLeadTime: 1,
        productionLeadTime: {
          $cond: [
            { $gt: ["$productionLeadTime.max_day", 0] },
            "$productionLeadTime",
            "$$REMOVE",
          ],
        },
        samplesAvailability: 1,
        paymentTerms: 1,
        incoTerms: 1,
        internationalShipping: 1,
        shippingUnit: 1,
        shippingQty: 1,
        shipmentIdentifier: 1,
        dispatchLeadTime: 1,
        brandName: 1,
        productVideo: 1,
        youtubeUrl: 1,
        certificates: 1,
        isCustomizable: 1,
        customization: 1,
        businessInfo: {
          subDomain: "$catalogInfo.subDomain",
          isCatalogPublished: "$catalogInfo.isCatalogPublished",
          companyLogo: "$businessInfo.companyLogo",
          years: {
            $cond: [
              { $ifNull: ["$businessInfo.yearOfEstablishment", false] },
              {
                $subtract: [
                  { $year: "$$NOW" },
                  "$businessInfo.yearOfEstablishment",
                ],
              },
              "$$REMOVE",
            ],
          },
          kycVerified: {
            $cond: [
              { $eq: ["$businessInfo.kycStatus", "Completed"] },
              true,
              false,
            ],
          },
          kybVerification: { $literal: false },
          uboVerification: {
            $cond: [
              {
                $and: [
                  {
                    $gt: [
                      {
                        $size: {
                          $ifNull: ["$businessInfo.uboVerification", []],
                        },
                      },
                      0,
                    ],
                  },
                  {
                    $allElementsTrue: {
                      $map: {
                        input: {
                          $ifNull: ["$businessInfo.uboVerification", []],
                        },
                        as: "ubo",
                        in: {
                          $eq: ["$$ubo.IdentityVerifyStatus", "Completed"],
                        },
                      },
                    },
                  },
                ],
              },
              true,
              false,
            ],
          },
          businessLocation: "$businessInfo.businessLocation",
          businessName: "$businessInfo.businessName",
          businessAddress: "$businessInfo.businessAddress",
          businessTypeSpecific: "$businessInfo.businessTypeSpecific",
          industry: "$businessInfo.industry",
          certificates: "$businessInfo.certificates",
          mainMarkets: "$businessInfo.mainMarkets",
          noOfProductionLines: "$businessInfo.noOfProductionLines",
          noOfQcStaff: "$businessInfo.noOfQcStaff",
          noOfRdStaff: "$businessInfo.noOfRdStaff",
          totalFactorySize: "$businessInfo.totalFactorySize",
          annualProductionCapacity: "$businessInfo.annualProductionCapacity",
          contractManufacturing: "$businessInfo.contractManufacturing",
          annualTurnover: "$businessInfo.annualTurnover",
        },
        // userInfo: {
        //   _id: "$userInfo._id",
        //   supplierActivity: "$userInfo.supplierActivity",
        //   verification: "$userInfo.verification",
        //   years: "6",
        //   businessName: {
        //     $cond: {
        //       if: {
        //         $eq: ["$userInfo.businessType", "register"],
        //       },
        //       then: "$userInfo.register.businessOperation.businessName",
        //       else: "$userInfo.unregister.businessOperation.businessName",
        //     },
        //   },
        //   country: {
        //     $cond: {
        //       if: {
        //         $eq: ["$userInfo.businessType", "register"],
        //       },
        //       then: "$userInfo.register.contactInformation.businessAddress.country",
        //       else: "$userInfo.unregister.contactInformation.businessAddress.country",
        //     },
        //   },
        // },
        globalRatings: 1,
        // activeOffer: 1,
        activeOffer: {
          $cond: {
            if: {
              $and: [
                { $eq: ["$activeOffer.validOffer", true] },
                { $eq: ["$activeOffer.isApproved", true] },
                { $gt: ["$activeOffer.expires", new Date()] },
              ],
            },
            then: "$activeOffer",
            else: null,
          },
        },
        uniqueId: 1,
      },
    },
  ];
}

export function CategoryListPipeline({
  query,
  skip,
  limitNumber,
}: ProductCategoryListPipelineParams): ProductCategoryListPipelineResult {
  const subcategoryId = decodeStructureQueryParams(query?.subcategory_id ?? "");

  const subcategoryLookup: PipelineStage[] = [];

  if (subcategoryId) {
    subcategoryLookup.push(
      { $match: { uniqueId: subcategoryId } },
      {
        // Convert mappedChildren (strings) to ObjectId if needed
        $addFields: {
          mappedChildren: {
            $map: {
              input: { $ifNull: ["$mappedChildren", []] },
              as: "id",
              in: { $toObjectId: "$$id" },
            },
          },
        },
      },
      {
        $lookup: {
          from: "productcategories",
          let: { categoryIds: "$mappedChildren" },
          pipeline: [
            {
              $match: {
                $expr: { $in: ["$_id", "$$categoryIds"] },
              },
            },
            // Project only the fields you want from productcategories
            { $project: { name: 1, liveUrl: 1 } },
          ],
          as: "productInfo",
        },
      },
      // If you want top-level fields name / liveUrl, map productInfo entries to a new shape.
      // productInfo will already contain only { name, liveUrl } for each matched category.
      // Example: produce a single flat array 'productInfo' (default behavior), or map if you want further shape changes
      {
        $project: {
          productInfo: 1, // keeps the array of trimmed objects
          // optionally create separate arrays of just names or urls:
          // names: { $map: { input: "$productInfo", as: "p", in: "$$p.name" } },
          // liveUrls: { $map: { input: "$productInfo", as: "p", in: "$$p.liveUrl" } },
        },
      }
    );
  }

  const dataQuery = [...subcategoryLookup,];
  const countPipeline: PipelineStage[] = [...dataQuery, { $count: "count" }];

  return { dataQuery: dataQuery, countPipeline: countPipeline };
}
