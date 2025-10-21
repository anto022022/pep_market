import { HttpException, HttpStatus } from "@nestjs/common";
import { PriceRangeFilter } from "src/interface/queryPipeInterface";
import { FilterQueryArrayInterface } from "src/interface/queryPipeInterface";
import { PipelineStage } from "mongoose";

export function decodeStructureQueryParams(query: string) {
  try {
    return JSON.parse(decodeURIComponent(query));
  } catch (error) {
    throw new HttpException(
      {
        message: "Invalid parameters",
        statusCode: 500,
        error: error?.stack
          ? error.stack
          : error.message
            ? error.message
            : "Invalid parameters",
        errorCode: 201002,
      },
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}

export function queryBuilder<T extends Record<string, string | number>>(
  enumObj: T,
  values: Array<FilterQueryArrayInterface>
) {
  try {
    return values.flatMap((ele) => {
      switch (ele.type) {
        case "common":
          let commonResult = commonQueryBuilder(enumObj, ele.key, ele.value);
          return commonResult ?? [];
        case "supplierVerificationStatus":
          let supplierVerificationStatusResult =
            supplierVerificationStatusBuild(enumObj, ele.key, ele.value);
          return supplierVerificationStatusResult ?? [];
        case "countryFilter":
          let countryResult = countryQueryBuilder(enumObj, ele.key, ele.value);
          return countryResult ?? [];
        case "category":
          let categoryResult = commonQueryBuilder(enumObj, ele.key, ele.value);
          return categoryResult ?? [];
        case "priceRange":
          let priceResult = priceQueryBuilder(ele.value);
          return priceResult ?? [];
        case "deliveryTime":
          let deliveryTimeResult = leadTimeQueryBuilder(ele.value);
          return deliveryTimeResult ?? [];
        // case "estimatedDelivery":
        //   console.log("Oranges are orange.");
        //   return undefined;
        default:
          return [];
      }
    });
  } catch (error) {
    console.log("error in query builder ==>", error);

    return [];
  }
}

export function commonQueryBuilder<
  T extends Record<string, string | number>,
  K extends keyof T,
>(enumObj: T, key: K, values: Array<string>) {
  if (
    !enumObj[key] ||
    !values ||
    !Array.isArray(values) ||
    values.length === 0
  ) {
    return [];
  }
  return { $match: { [enumObj[key]]: { $in: values } } };
}

export function countryQueryBuilder<
  T extends Record<string, string | number>,
  K extends keyof T,
>(enumObj: T, key: K, values: Array<string>) {
  if (!values || values.length === 0) return [{ $match: {} }];
  const regexArray = values.map((name) => new RegExp(name, "i"));

  const pipeline: PipelineStage[] = [
    {
      $match: {
        "$businessInfo.businessLocation.code": {
          $elemMatch: {
            name: { $in: regexArray },
          },
        },
      },
    },
  ];
  return pipeline;
  // return { $match: { [enumObj[key]]: { $in: values } } };
}

export function supplierVerificationStatusBuild<
  T extends Record<string, string | number>,
  K extends keyof T,
>(enumObj: T, key: K, values: Array<string>) {
  if (!values || !Array.isArray(values) || values.length === 0) {
    return [];
  }

  const pipeline: any[] = [];

  // Step 1: Add computed fields
  pipeline.push({
    $addFields: {
      kycVerification: {
        $eq: ["$businessInfo.kycStatus", "Completed"],
      },
      kybVerification: {
        $eq: ["$businessInfo.BusinessVerifyStatus", "Completed"],
      },
      uboVerification: {
        $and: [
          {
            $gt: [
              { $size: { $ifNull: ["$businessInfo.uboVerification", []] } },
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
    },
  });

  // Step 2: Build $match conditions based on values
  const conditions: any[] = [];

  if (values.includes("trueBasic")) {
    conditions.push({ kycVerification: true });
  }

  if (values.includes("trueVerified")) {
    conditions.push({
      $and: [{ kybVerification: true }, { uboVerification: true }],
    });
  }

  if (conditions.length > 0) {
    pipeline.push({
      $match: {
        $or: conditions,
      },
    });
  }

  return pipeline;
}

export function priceQueryBuilder(value: PriceRangeFilter) {
  try {
    if (!value?.maxPrice || !value?.minPrice) return [];
    const { minPrice, maxPrice } = value;
    return {
      $match: {
        $or: [
          {
            "pricing.pricingType": "fixed",
            "pricing.unitPrice": { $gte: minPrice, $lte: maxPrice },
          },
          {
            "pricing.pricingType": "priceRange",
            "pricing.minPrice": { $lte: maxPrice },
            "pricing.maxPrice": { $gte: minPrice },
          },
          {
            "pricing.pricingType": "bulk",
            $expr: {
              $and: [
                {
                  $lte: [
                    { $arrayElemAt: ["$pricing.bulkPrices.price", 0] },
                    maxPrice,
                  ],
                },
                {
                  $gte: [
                    { $arrayElemAt: ["$pricing.bulkPrices.price", -1] },
                    minPrice,
                  ],
                },
              ],
            },
          },
        ],
      },
    };
  } catch (error) {
    console.log("priceQueryError===>", error);
    return [];
  }
}

export function leadTimeQueryBuilder(
  value: Array<{
    minDate: number;
    maxDate: number;
  }>
) {
  try {
    if (value?.length === 0) return [];
    let minDate = 0;
    let maxDate = 0;
    for (let index = 0; index < value.length; index++) {
      minDate += value[index].minDate;
      maxDate += value[index].maxDate;
    }

    return {
      $match: {
        $expr: {
          $and: [
            {
              $gte: [
                {
                  $add: [
                    "$productionLeadTime.min_day",
                    "$dispatchLeadTime.min_day",
                  ],
                },
                minDate,
              ],
            },
            {
              $lte: [
                {
                  $add: [
                    "$productionLeadTime.max_day",
                    "$dispatchLeadTime.max_day",
                  ],
                },
                maxDate,
              ],
            },
          ],
        },
      },
    };
  } catch (error) {
    console.log("leadTimeQueryError ===>", error);
    return [];
  }
}
