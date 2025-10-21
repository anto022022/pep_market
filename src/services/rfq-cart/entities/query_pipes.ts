import { PipelineStage, Types } from "mongoose";
import { RFQType } from "src/interface/rfq/rfqCart.interface";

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

// export function ProductListPipeLine({
//   query,
//   skip,
//   limitNumber,
// }: ProductListPipelineParams): PipelineStage[] {
//   const project = {
//     $project: {
//       _id: 1,
//       productName: 1,
//       activeOffer: 1,
//       pricing: 1,
//       productImage: 1,
//       category: 1,
//       subCategory: 1,
//       views: 1,
//       inquiries: 1,
//       wishList: 1,
//       currency: 1,
//       productionLeadTime: 1,
//       dispatchLeadTime: 1,
//       stockAvailability: 1,
//       minOrderQuantity: 1,
//       liveUrl: 1,
//       moqUnit: 1,
//       brandName: 1,
//       countryOfOrigin: 1,
//       analytics: 1,
//       userInfo: {
//         _id: "$userInfo._id",
//         businessType: "$userInfo.businessType",
//         supplierActivity: "$userInfo.supplierActivity",
//         verification: "$userInfo.verification",
//         years: "6",
//         businessName: {
//           $cond: {
//             if: {
//               $eq: ["$userInfo.businessType", "register"],
//             },
//             then: "$userInfo.register.businessOperation.businessName",
//             else: "$userInfo.unregister.businessOperation.businessName",
//           },
//         },
//       },
//     },
//   };

//   const globalMatch: PipelineStage.Match = {
//     $match: {},
//   };

//   let filterByQuery =
//     query?.filterBy && decodeStructureQueryParams(query?.filterBy ?? "");

//   let filterByPipeline: PipelineStage[] = [];

//   if (filterByQuery) {
//     let preparedFilterQuery = queryBuilder(
//       ProductFilterByQueryEnum,
//       filterByQuery
//     );
//     filterByPipeline =
//       preparedFilterQuery.length > 0 ? preparedFilterQuery : [];
//   }

//   let categoryIdArray: Array<string> =
//     query?.category_id && decodeStructureQueryParams(query?.category_id ?? "");
//   if (categoryIdArray && categoryIdArray.length > 0) {
//     globalMatch.$match = {
//       ...globalMatch.$match,
//       "category.uniqueId": { $in: categoryIdArray },
//     };
//   }
//   let subCategoryIdArray: Array<string> =
//     query?.subcategory_id &&
//     decodeStructureQueryParams(query?.subcategory_id ?? "");
//   if (subCategoryIdArray && subCategoryIdArray.length > 0) {
//     globalMatch.$match = {
//       ...globalMatch.$match,
//       "subCategory.uniqueId": { $in: subCategoryIdArray },
//     };
//   }
//   let productCatIdArray: Array<string> =
//     query?.productCategory_id &&
//     decodeStructureQueryParams(query?.productCategory_id ?? "");
//   if (productCatIdArray && productCatIdArray.length > 0) {
//     globalMatch.$match = {
//       ...globalMatch.$match,
//       "productCategory.uniqueId": { $in: productCatIdArray },
//     };
//   }

//   const match: PipelineStage.Match = {
//     $match: {},
//   };
//   if (
//     query?.specificSort &&
//     query.specificSort === ProductSpecificSortEnum.recentlyList
//   ) {
//     match.$match = {
//       ...match.$match,
//       createdAt: {
//         $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
//       },
//     };
//   }
//   if (
//     query?.specificSort &&
//     query.specificSort === ProductSpecificSortEnum.topExport
//   ) {
//     match.$match = {
//       ...match.$match,
//       internationalShipping: "yes",
//     };
//   }
//   const sort: PipelineStage.Sort = {
//     $sort: {
//       views: 1,
//       inquiries: 1,
//       wishList: 1,
//     },
//   };

//   return [
//     ...userLookup,
//     ...(Object.keys(globalMatch.$match).length > 0 ? [globalMatch] : []),
//     ...(Object.keys(match.$match).length > 0 ? [match] : []),
//     ...filterByPipeline,
//     project,
//     sort,
//     {
//       $facet: {
//         paginatedResults: [{ $skip: skip }, { $limit: limitNumber }],
//         totalCount: [{ $count: "count" }],
//       },
//     },
//   ];
// }

// rfqCart/aggregations/buildRfqCartPipeline.ts

export function buildRfqCartPipeline(payload: {
  createdBy: Types.ObjectId;
  rfqType?: string;
}) {
  const { createdBy, rfqType } = payload;

  const isLong = rfqType === RFQType?.LONG;

  const basePipeline: any[] = [
    {
      $match: {
        createdBy,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "liveproducts",
        localField: "productId",
        foreignField: "_id",
        as: "productInfo",
      },
    },
    {
      $unwind: {
        path: "$productInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "productInfo.createdBy",
        foreignField: "_id",
        as: "productCreator",
      },
    },
    {
      $unwind: {
        path: "$productCreator",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "businessprofiles",
        localField: "productInfo.businessOf",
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

  const longProject = {
    _id: 1,
    createdBy: 1,
    productInfo: {
      _id: "$productInfo._id",
      productImage: "$productInfo.productImage",
      productName: "$productInfo.productName",
      pricing: "$productInfo.pricing",
      minOrderQuantity: "$productInfo.minOrderQuantity",
      moqUnit: "$productInfo.moqUnit",
      stockAvailability: "$productInfo.stockAvailability",
      dispatchLeadTime: "$productInfo.dispatchLeadTime",
      // variants: {
      //   $filter: {
      //     input: "$productInfo.variants",
      //     as: "variant",
      //     cond: { $eq: ["$$variant.available", true] },
      //   },
      // },
      productionLeadTime: "$productInfo.productionLeadTime",
      currency: "$productInfo.currency",
      activeOffer: {
        $cond: {
          if: {
            $and: [
              { $eq: ["$productInfo.activeOffer.validOffer", true] },
              { $eq: ["$productInfo.activeOffer.isApproved", true] },
              { $gt: ["$productInfo.activeOffer.expires", new Date()] },
            ],
          },
          then: "$productInfo.activeOffer",
          else: null,
        },
      },
    },
    productCreator: {
      _id: 1,
      topManufacture: "$productCreator.topManufacture",
      supplierActivity: "$productCreator.supplierActivity",
      verification: "$productCreator.verification",
      years: "6",
      businessName: {
        $cond: {
          if: { $eq: ["$productCreator.businessType", "register"] },
          then: "$productCreator.register.businessOperation.businessName",
          else: "$productCreator.unregister.businessOperation.businessName",
        },
      },
      country: {
        $cond: {
          if: { $eq: ["$productCreator.businessType", "register"] },
          then: "$productCreator.register.contactInformation.businessAddress.country",
          else: "$productCreator.unregister.contactInformation.businessAddress.country",
        },
      },
    },
    category: "$productInfo.category.uniqueId",
    variants: 1,
    selectedVariants: 1,
    isActive: 1,
    createdAt: 1,
    productId: 1,
    totalOrderQuantity: 1,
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
        $cond: [{ $eq: ["$businessInfo.kycStatus", "Completed"] }, true, false],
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
  };

  const shortProject = {
    _id: 1,
    createdBy: 1,
    rfqCreator: {
      _id: 1,
      name: 1,
      email: 1,
    },
    productCreator: {
      _id: 1,
      businessName: {
        $cond: {
          if: { $eq: ["$productCreator.businessType", "register"] },
          then: "$productCreator.register.businessOperation.businessName",
          else: "$productCreator.unregister.businessOperation.businessName",
        },
      },
    },
    productInfo: {
      productImage: "$productInfo.productImage",
      productName: "$productInfo.productName",
      pricing: "$productInfo.pricing",
      moqUnit: "$productInfo.moqUnit",
      currency: "$productInfo.currency",
      activeOffer: {
        $cond: {
          if: {
            $and: [
              { $eq: ["$productInfo.activeOffer.validOffer", true] },
              { $eq: ["$productInfo.activeOffer.isApproved", true] },
              { $gt: ["$productInfo.activeOffer.expires", new Date()] },
            ],
          },
          then: "$productInfo.activeOffer",
          else: undefined,
        },
      },
    },
    productId: 1,
    variants: 1,
    selectedVariants: 1,
    totalOrderQuantity: 1,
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
        $cond: [{ $eq: ["$businessInfo.kycStatus", "Completed"] }, true, false],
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
  };

  basePipeline.push({
    $project: isLong ? longProject : shortProject,
  });

  return basePipeline;
}

export function buildRfqCartShortPipeline(payload: {
  createdBy: Types.ObjectId;
  rfqType?: string;
}) {
  const { createdBy, rfqType } = payload;

  const pipeline: any[] = [
    {
      $match: {
        createdBy,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "liveproducts",
        localField: "productId",
        foreignField: "_id",
        as: "productInfo",
      },
    },
    {
      $unwind: {
        path: "$productInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "productInfo.createdBy",
        foreignField: "_id",
        as: "productCreator",
      },
    },
    {
      $unwind: {
        path: "$productCreator",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 1,
        createdBy: 1,
        rfqCreator: {
          _id: 1,
          name: 1,
          email: 1,
        },
        productCreator: {
          _id: 1,

          businessName: {
            $cond: {
              if: {
                $eq: ["$productCreator.businessType", "register"],
              },
              then: "$productCreator.register.businessOperation.businessName",
              else: "$productCreator.unregister.businessOperation.businessName",
            },
          },
        },
        productInfo: {
          productImage: "$productInfo.productImage",
          productName: "$productInfo.productName",
          pricing: "$productInfo.pricing",
          moqUnit: "$productInfo.moqUnit",
        },
        productId: 1,
      },
    },
  ];

  return pipeline;
}
