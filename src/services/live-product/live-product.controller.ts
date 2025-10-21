import {
  Controller,
  Get,
  Param,
  Put,
  Query,
  UseInterceptors,
} from "@nestjs/common";
import { TransformInterceptor } from "src/pipes/response-interceptor";
import {
  CurrencyDto,
  FaqListDto,
  FiltersListDto,
  ProductCategoryDto,
  ProductListDto,
  SearchProductListDto,
  SupplierListDto,
  UniqueIdDto,
} from "./dto/live-product.dto";
import { LiveProductService } from "./live-product.service";

@Controller("markets")
@UseInterceptors(TransformInterceptor)
export class LiveProductController {
  constructor(private LiveProductService: LiveProductService) { }

  @Get("products-list")
  async getProduct(@Query() query: ProductListDto): Promise<any> {
    return await this.LiveProductService.getLiveProducts({ query });
  }

  @Get("get-category-faq-list")
  async getFAQCategoryList(@Query() query: FaqListDto): Promise<any> {
    return await this.LiveProductService.getFAQListProducts({ query });
  }

  @Get("search-products-list")
  async getSearchProductsList(
    @Query() query: SearchProductListDto
  ): Promise<any> {
    return await this.LiveProductService.getSearchProductsList({ query });
  }

  @Get("offer-list")
  async getCategoryOfferList(@Query() query: ProductListDto): Promise<any> {
    return await this.LiveProductService.getOfferList({
      query,
    });
  }

  @Get("supplier-list")
  async getCategorySuppliersList(
    @Query() query: SupplierListDto
  ): Promise<any> {
    return await this.LiveProductService.getSuppliersList({
      query,
    });
  }

  // @Post("sub-category-supplier-list")
  // async getSubCategoryProductList(
  //   @Query() query: any,
  //   @Body() body: any
  // ): Promise<any> {
  //   console.log("query", query);

  //   return await this.LiveProductService.getSubCategoryProductList({
  //     query,
  //     body,
  //   });
  // }

  @Get("live-product/:_id")
  async getLiveProduct(
    @Query() query: CurrencyDto,
    @Param() param: UniqueIdDto
  ): Promise<any> {
    return await this.LiveProductService.getLiveProduct({ param, query });
  }

  @Get("filters-list")
  async getFiltersList(@Query() query: FiltersListDto): Promise<any> {
    return await this.LiveProductService.getFiltersList({ query });
  }

  @Put("analytics-view/:_id")
  async updateAnalytics(@Param() param: UniqueIdDto) {
    return await this.LiveProductService.updateAnalytics({ param });
  }

  @Put("analytics-share/:_id")
  async updateAnalyticsShare(@Param() param: UniqueIdDto) {
    return await this.LiveProductService.updateAnalyticsShare({ param });
  }

  @Get("product-category-list")
  async getProductCategoryList(
    @Query() query: ProductCategoryDto
  ): Promise<any> {
    return await this.LiveProductService.getProductCategoryList({
      query,
    });
  }
}
