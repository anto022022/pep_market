
export function ProductReviewsListPipeLine({
  limit,
  page,
  queryMatch,
  sort,
  productMatch,
}: {
  limit: number;
  page: number;
  queryMatch: any;
  productMatch: any;
  sort: any;
}) {
  console.log("queryMatch", queryMatch);
  console.log("productMatch", productMatch);
  console.log("sort", sort);
  return [
    {
      $facet: {
        paginatedResults: [
          { $match: queryMatch },
          { $sort: sort },
          {
            $project: {
              _id: 1,
              productId: 1,
              review: 1,
              rating: 1,
              endorsmentFlag: 1,
              attachments: 1,
              createdAt: 1,
              isHelpful: 1,
              reviewerName: 1,
            },
          },
          { $skip: (page - 1) * limit },
          { $limit: limit },
        ],
        totalListCount: [
          { $match: queryMatch },
          { $count: "count" },
        ],
        totalItems: [
          { $match: productMatch },
          { $count: "count" },
        ],
        ratingCounts: [
          { $match: productMatch },
          {
            $group: {
              _id: "$rating",
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ];
}
