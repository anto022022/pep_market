import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import mongoose, { Model, Types } from "mongoose";
import { GlobalPayload, MongoId } from "src/interface/common";
import { Review, ReviewDocument } from "src/schema/review/reviewSchema";
import {
  LiveProduct,
  LiveProductDocument,
} from "src/schema/liveProduct/liveProduct.schema";
import {
  CreateProductReviewDto,
  ProductReviewsListDto,
  UpdateProductReviewDto,
} from "./dto/reviews.dto";
import { ProductReviewsListPipeLine } from "./entities/query_pipes";
import { User, UserDocument } from "src/schema/user.schema";
import {
  ReviewTypeEnum,
  SortByEnum,
  StarRatingEnum,
} from "src/interface/Review/review";
import { UniqueIdDto } from "../live-product/dto/live-product.dto";

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(LiveProduct.name, "app")
    private liveProductModel: Model<LiveProductDocument>,
    @InjectModel(Review.name, "app")
    private reviewModel: Model<ReviewDocument>,
    @InjectModel(User.name, "app")
    private userModel: Model<UserDocument>
  ) {}

  async getProductReviewsList({
    param,
    query,
  }: {
    param: UniqueIdDto;
    query: ProductReviewsListDto;
  }): Promise<any> {
    const productId = param._id;
    if (!productId) {
      throw new HttpException(
        {
          message: "Product ID is required",
          statusCode: 400,
          error: "Product ID is required",
          errorCode: 201002,
        },
        HttpStatus.BAD_REQUEST
      );
    }

    // Clean up query object to remove 'undefined' string values
    const cleanQuery = Object.fromEntries(
      Object.entries(query).filter(([_, value]) => value !== "undefined")
    );

    const {
      page: cleanPage,
      limit: cleanLimit,
      sortBy: cleanSortBy,
      status: cleanStatus,
      endorsmentFlag: cleanEndorsmentFlag,
      isReviews: cleanIsReviews,
      starRating: cleanStarRating,
      isAttachements: cleanIsAttachements,
    } = cleanQuery;

    const pageNumber = Number(cleanPage) ?? 1;
    const limitNumber = Number(cleanLimit) ?? 10;

    const queryMatch: Record<string, any> = {};
    const sort: Record<string, any> = {};
    sort.rating = -1;
    if (cleanSortBy === SortByEnum.OLDEST) {
      sort.createdAt = 1;
    }
    if (cleanSortBy === SortByEnum.NEWEST) {
      sort.createdAt = -1;
    }
    if (cleanSortBy === SortByEnum.LOWEST_RATING) {
      sort.rating = 1;
    }

    if (cleanStatus) {
      console.log("status", cleanStatus);
      queryMatch.status = cleanStatus;
    }
    if (cleanEndorsmentFlag) {
      console.log("endorsmentFlag", cleanEndorsmentFlag);
      queryMatch.endorsmentFlag = cleanEndorsmentFlag;
    }
    if (cleanIsReviews) {
      queryMatch.review = { $ne: null };
    }
    if (cleanStarRating) {
      switch (cleanStarRating) {
        case StarRatingEnum.ONE_STAR:
          queryMatch.rating = 1;
          break;
        case StarRatingEnum.TWO_STAR:
          queryMatch.rating = 2;
          break;
        case StarRatingEnum.THREE_STAR:
          queryMatch.rating = 3;
          break;
        case StarRatingEnum.FOUR_STAR:
          queryMatch.rating = 4;
          break;
        case StarRatingEnum.FIVE_STAR:
          queryMatch.rating = 5;
          break;
      }
    }
    if (cleanIsAttachements) {
      queryMatch.attachments = { $ne: null };
    }

    // Add productId filter to queryMatch for main review filtering
    queryMatch.productId = new Types.ObjectId(productId);

    const pipeline = ProductReviewsListPipeLine({
      limit: limitNumber,
      page: pageNumber,
      queryMatch,
      productMatch: { productId: new Types.ObjectId(productId) },
      sort,
    });

    const [aggregationResult] = await this.reviewModel.aggregate(pipeline);

    const paginatedResults = aggregationResult?.paginatedResults || [];
    const filteredCount = aggregationResult?.totalListCount?.[0]?.count || 0;
    const productCount = aggregationResult?.totalItems?.[0]?.count || 0;

    // Map ratingCounts to { 1: x, 2: y, ..., 5: z }
    const ratingBreakdown = [1, 2, 3, 4, 5].reduce(
      (acc, r) => {
        const found = aggregationResult?.ratingCounts?.find(
          (rc) => rc._id === r
        );
        acc[r] = found?.count || 0;
        return acc;
      },
      {} as Record<number, number>
    );
    return {
      statusCode: 200,
      message: "Reviews fetched successfully",
      result: {
        listData: {
          result: paginatedResults,
          totalPages: Math.ceil(filteredCount / limitNumber),
          currentPage: pageNumber,
          totalListCount: filteredCount,
        },
        totalItems: productCount,
        ratingBreakdown,
      },
    };
  }

  async createProductReview(
    user: User,
    payload: CreateProductReviewDto
  ): Promise<any> {
    if (!user) {
      throw new HttpException(
        {
          message: "Only logged in users can review products",
          statusCode: 400,
          error: "Only logged in users can review products",
          errorCode: 201002,
        },
        HttpStatus.BAD_REQUEST
      );
    }
    const userObject = await this.userModel.findById(user._id);
    if (!userObject) {
      throw new HttpException(
        {
          message: "User not found",
          statusCode: 404,
          error: "User not found",
          errorCode: 201002,
        },
        HttpStatus.NOT_FOUND
      );
    }

    const reviewExist = await this.reviewModel.findOne({
      productId: payload.productId,
      createdBy: userObject._id,
      reviewerName: userObject.name,
    });
    if (reviewExist) {
      throw new HttpException(
        {
          message: "You have already reviewed this product",
          statusCode: 400,
          error: "You have already reviewed this product",
          errorCode: 201002,
        },
        HttpStatus.BAD_REQUEST
      );
    }
    const { productId, review, rating, endorsmentFlag } = payload;
    //update the product review count
    const product = await this.liveProductModel.findById(productId);
    if (!product) {
      throw new HttpException(
        {
          message: "Product not found",
          statusCode: 404,
          error: "Product not found",
          errorCode: 201002,
        },
        HttpStatus.NOT_FOUND
      );
    }
    if (!product.globalRatings) {
      product.globalRatings = {
        averageRating: rating,
        totalRatings: 1,
      };
    } else {
      product.globalRatings.averageRating =
        (product.globalRatings.averageRating *
          product.globalRatings.totalRatings +
          rating) /
        (product.globalRatings.totalRatings + 1);
      product.globalRatings.totalRatings =
        product.globalRatings.totalRatings + 1;
    }
    //update the product rating

    //update the product review count
    await this.liveProductModel.findByIdAndUpdate(productId, {
      globalRatings: product.globalRatings,
    });
    //create the review
    const newReview = new this.reviewModel({
      productId,
      review,
      rating,
      endorsmentFlag,
      userId: user._id,
      reviewerName: userObject.name,
      reviewType: ReviewTypeEnum.PRODUCT,
    });
    await newReview.save();

    if (!newReview) {
      throw new HttpException(
        {
          message: "Review not created",
          statusCode: 500,
          error: "Review not created",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    return {
      statusCode: 200,
      message: "Review created successfully",
      result: newReview,
    };
  }

  async updateProductReview({
    param,
    payload,
    user,
  }: {
    param: UniqueIdDto;
    payload: UpdateProductReviewDto;
    user: User;
  }): Promise<any> {
    const reviewId = param._id;

    const userObject = await this.userModel.findById(user._id);
    if (!userObject) {
      throw new HttpException(
        {
          message: "User not found",
          statusCode: 404,
          error: "User not found",
          errorCode: 201002,
        },
        HttpStatus.NOT_FOUND
      );
    }
    if (!reviewId) {
      throw new HttpException(
        {
          message: "Review ID is required",
          statusCode: 400,
          error: "Review ID is required",
          errorCode: 201002,
        },
        HttpStatus.BAD_REQUEST
      );
    }
    let review;
    if (userObject.userType === "Admin") {
      const adminQuery = { _id: new Types.ObjectId(reviewId) };
      review = await this.reviewModel.findOne(adminQuery);
    } else {
      const userQuery = {
        _id: new Types.ObjectId(reviewId),
        userId: userObject._id,
      };
      review = await this.reviewModel.findOne(userQuery);
    }

    if (!review) {
      throw new HttpException(
        {
          message: "Review not found",
          statusCode: 404,
          error: "Review not found",
          errorCode: 201002,
        },
        HttpStatus.NOT_FOUND
      );
    }
    //update the product rating
    const product = await this.liveProductModel.findById(review.productId);
    if (!product) {
      throw new HttpException(
        {
          message: "Product not found",
          statusCode: 404,
          error: "Product not found",
          errorCode: 201002,
        },
        HttpStatus.NOT_FOUND
      );
    }
    if (payload?.rating && payload?.rating !== review.rating) {
      //calculate the current rating
      const currentRating =
        (product.globalRatings.averageRating *
          product.globalRatings.totalRatings -
          review.rating) /
        product.globalRatings.totalRatings;

      //update the product rating
      const newRating =
        (currentRating * (product.globalRatings.totalRatings - 1) +
          payload?.rating) /
        (product.globalRatings.totalRatings - 1);
      //update the product rating
      await this.liveProductModel.findByIdAndUpdate(review.productId, {
        globalRatings: {
          averageRating: newRating,
        },
      });
    }
    //update the review
    const updatedReview = await this.reviewModel.findByIdAndUpdate(
      reviewId,
      payload,
      {
        new: true,
      }
    );
    if (!updatedReview) {
      throw new HttpException(
        {
          message: "Review not updated",
          statusCode: 500,
          error: "Review not updated",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    return {
      statusCode: 200,
      message: "Review updated successfully",
      result: updatedReview._id,
    };
  }
}
