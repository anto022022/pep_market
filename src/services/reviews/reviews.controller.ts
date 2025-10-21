import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import {
  CreateProductReviewDto,
  ProductReviewsListDto,
  UpdateProductReviewDto,
} from "./dto/reviews.dto";
import { User } from "src/schema/user.schema";
import { ReviewsService } from "./reviews.service";
import { UniqueIdDto } from "../live-product/dto/live-product.dto";
import { CurrentUser } from "src/decorator/get-current-user.decorator";
import { TransformInterceptor } from "src/pipes/response-interceptor";
import { AuthGuard } from "src/guard/user.guard";

@Controller("reviews")
@UseInterceptors(TransformInterceptor)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }
  @UseGuards(AuthGuard)
  @Post("product-create")
  createProductReview(
    @Body() payload: CreateProductReviewDto,
    @CurrentUser() user: User
  ) {
    return this.reviewsService.createProductReview(user, payload);
  }

  @Get("product-list/:_id")
  getProductReviewsList(
    @Param() param: UniqueIdDto,
    @Query() query: ProductReviewsListDto
  ) {
    return this.reviewsService.getProductReviewsList({
      param,
      query,
    });
  }
  @UseGuards(AuthGuard)

  @Patch("product-update/:_id")
  updateProductReview(
    @Param() param: UniqueIdDto,
    @Body() payload: UpdateProductReviewDto,
    @CurrentUser() user: User
  ) {
    return this.reviewsService.updateProductReview({
      param,
      payload,
      user,
    });
  }
}
