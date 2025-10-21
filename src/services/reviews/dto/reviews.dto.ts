import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from "class-validator";
import { Max } from "class-validator";
import { Min } from "class-validator";
import { IsString } from "class-validator";
import {
  ReviewFlagEnum,
  ReviewStatusEnum,
  SortByEnum,
  StarRatingEnum,
  EndorsmentFlagEnum,
  AttachmentType,
} from "src/interface/Review/review";

export class ProductReviewsListDto {
  @Type(() => Number)
  @IsNumber({}, { message: "page must be a number" })
  page: number;

  @Type(() => Number)
  @IsNumber({}, { message: "limit must be a number" })
  limit: number;

  @IsOptional()
  @IsEnum(ReviewStatusEnum, { message: "Invalid status" })
  status?: ReviewStatusEnum;

  @IsOptional()
  @IsEnum(EndorsmentFlagEnum, { message: "Invalid endorsmentFlag" })
  endorsmentFlag?: EndorsmentFlagEnum;

  @IsOptional()
  @IsBoolean({ message: "isReviews must be a boolean" })
  isReviews?: boolean;

  @IsOptional()
  @IsEnum(SortByEnum, { message: "Invalid sortByEnum" })
  sortBy?: SortByEnum;

  @IsOptional()
  @IsEnum(StarRatingEnum, { message: "Invalid starRatingEnum" })
  starRating?: StarRatingEnum;

  @IsOptional()
  @IsBoolean({ message: "isAttachements must be a boolean" })
  isAttachements?: boolean;
}


export class CreateProductReviewDto {
  @IsNotEmpty({ message: "productId param is required" })
  @IsMongoId({ message: "Invalid Id parameter" })
  productId: string;

  @IsOptional()
  @IsArray({ message: "attachements must be an array" })
  attachements?: AttachmentType[];

  @IsNotEmpty({ message: "rating param is required" })
  @IsNumber({}, { message: "rating must be a number" })
  @Min(1, { message: "rating must be greater than 0" })
  @Max(5, { message: "rating must be less than 5" })
  rating: number;

  @IsOptional()
  @IsString({ message: "review must be a string" })
  review?: string;

  @IsOptional()
  @IsEnum(EndorsmentFlagEnum, { message: "Invalid endorsmentFlag" })
  endorsmentFlag?: EndorsmentFlagEnum;
}



export class UpdateProductReviewDto {

  @IsOptional()
  @IsString({ message: "review must be a string" })
  review?: string;

  @IsOptional()
  @IsNumber({}, { message: "rating must be a number" })
  @Min(1, { message: "rating must be greater than 0" })
  @Max(5, { message: "rating must be less than 5" })
  rating?: number;

  @IsOptional()
  @IsEnum(EndorsmentFlagEnum, { message: "Invalid endorsmentFlag" })
  endorsmentFlag?: EndorsmentFlagEnum;

  @IsOptional()
  @IsEnum(ReviewFlagEnum, { message: "Invalid flag" })
  flag?: ReviewFlagEnum;

  @IsOptional()
  @IsString({ message: "flagReason must be a string" })
  flagReason?: string;

  @IsOptional()
  @IsString({ message: "flagComment must be a string" })
  flagComment?: string;

  @IsOptional()
  @IsEnum(ReviewStatusEnum, { message: "Invalid status" })
  status?: ReviewStatusEnum;

  @IsOptional()
  @IsBoolean({ message: "isHelpful must be a boolean" })
  isHelpful?: boolean;
}
