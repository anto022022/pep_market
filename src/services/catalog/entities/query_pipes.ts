/**
 * Catalog Query Pipes
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */
import { PipelineStage, Types } from "mongoose";

interface ProductListQueryBuilderParams {
  userMatch: Record<string, any>;
  queryMatch: Record<string, any>;
  sortField: string;
  sortOrder: 1 | -1;
  pageNumber: number;
  limitNumber: number;
}
interface AdminProductListQueryBuilderParams {
  userMatch: Record<string, any>;
  queryMatch: Record<string, any>;
  sortField: string;
  sortOrder: 1 | -1;
  pageNumber: number;
  limitNumber: number;
  filterFeild: string;
  search?: string;
}
interface CatalogProductGroupQuery {
  createdBy: string;
}
export function buildProductListAggregationPipeline({
  queryMatch,
  userMatch,
  sortField,
  sortOrder,
  pageNumber,
  limitNumber,
}: ProductListQueryBuilderParams): PipelineStage[] {
  const sort: Record<string, 1 | -1> = {
    ...(sortField ? { [sortField]: sortOrder } : { createdAt: -1 }),
  };

  return [
    { $match: userMatch },
    {
      $facet: {
        paginatedResults: [
          { $match: queryMatch },
          { $sort: sort },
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
            $project: {
              _id: 1,
              productName: 1,
              activeOffer: 1,
              pricing: 1,
              productImageSrc: {
                $let: {
                  vars: {
                    firstImage: { $arrayElemAt: ["$productImage", 0] },
                  },
                  in: "$$firstImage.src",
                },
              },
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
              showInCatalog: 1,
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
                                $eq: [
                                  "$$ubo.IdentityVerifyStatus",
                                  "Completed",
                                ],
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
                businessType: "$businessInfo.businessType",
                businessName: "$businessInfo.businessName",
                businessLocation: "$businessInfo.businessLocation",
              },
            },
          },
          { $skip: (pageNumber - 1) * limitNumber },
          { $limit: limitNumber },
        ],
        totalItems: [{ $count: "count" }],
        totalDrafted: [{ $match: { isDraft: true } }, { $count: "count" }],
        totalArchived: [{ $match: { isArchived: true } }, { $count: "count" }],
      },
    },
  ];
}

export function buildProductGroupPipeline(
  catalog: CatalogProductGroupQuery
): PipelineStage[] {
  return [
    {
      $match: {
        createdBy: new Types.ObjectId(catalog.createdBy),
      },
    },
    {
      $lookup: {
        from: "liveproducts",
        localField: "_id",
        foreignField: "productGroup",
        as: "products",
        pipeline: [
          {
            $match: {
              showInCatalog: true,
            },
          },
          {
            $project: {
              _id: 1,
              productName: 1,
              skuCode: 1,
              productImage: 1,
              countryOfOrigin: 1,
              category: 1,
            },
          },
        ],
      },
    },
    {
      $match: {
        "products.0": { $exists: true },
      },
    },
    {
      $project: {
        groupName: 1,
      },
    },
  ];
}
