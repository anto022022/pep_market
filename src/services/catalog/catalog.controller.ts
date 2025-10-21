/**
 * CatalogController
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */

// -------------------------------------------
// NestJS Core Modules
// -------------------------------------------
import {
  Body,
  Controller,
  Get,
  Headers,
  Ip,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";

// -------------------------------------------
// Services
// -------------------------------------------
import { CatalogService } from "./catalog.service";

// -------------------------------------------
// Guards & Interceptors
// -------------------------------------------
import { AuthGuard } from "src/guard/user.guard";
import { TransformInterceptor } from "src/pipes/response-interceptor";

// -------------------------------------------
// Custom Decorators & User Context
// -------------------------------------------
import { CurrentUser } from "src/decorator/get-current-user.decorator";
import { User } from "src/schema/user.schema";

// -------------------------------------------
// Data Transfer Objects (DTOs)
// -------------------------------------------
import { CreateCatalogDto, EnquiryCreateDto } from "./dto/create-catalog.dto";
import { UpdateCatalogDto, SubdomainDto } from "./dto/update-catalog.dto";

// -------------------------------------------
// interfaces
// -------------------------------------------
interface FetchList {
  sort_by?: string;
  order?: number;
  search?: string;
  page?: number;
  limit?: number;
  isArchived?: string;
  status?: string;
  type?: string;
  isDraft?: string;
}

@Controller("catalog")
@UseInterceptors(TransformInterceptor)
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  /**
   * Create a new catalog for the authenticated user
   */
  @UseGuards(AuthGuard)
  @Post("create")
  createCatalog(@CurrentUser() user: User, @Body() body: CreateCatalogDto) {
    return this.catalogService.createCatalog(user, body);
  }

  /**
   * Update catalog data for the authenticated user by stage
   */
  @UseGuards(AuthGuard)
  @Patch("update")
  updateCatalog(
    @CurrentUser() user: User,
    @Body() body: UpdateCatalogDto,
    @Query("stage") stage: string
  ) {
    return this.catalogService.updateCatalog(user, body, stage);
  }

  /**
   * Get form values of catalog by stage (e.g., homepage, products)
   */
  @UseGuards(AuthGuard)
  @Get("catalog-form-details")
  getCatalogFormDetails(
    @CurrentUser() user: User,
    @Query("stage") stage: string
  ) {
    return this.catalogService.getCatalogFormDetails(user, stage);
  }

  /**
   * Get current catalog stage status for the authenticated user
   */
  @UseGuards(AuthGuard)
  @Get("catalog-stage-status")
  getCatalogStage(@CurrentUser() user: User) {
    return this.catalogService.getCatalogStage(user);
  }

  /**
   * Get current catalog stage status for the authenticated user
   */
  @UseGuards(AuthGuard)
  @Get("product-list")
  getProductList(@CurrentUser() user: User, @Query() query: FetchList) {
    return this.catalogService.getProductList(user, query);
  }

  /**
   * Get the complete catalog data for the authenticated user
   */
  @UseGuards(AuthGuard)
  @Get("catalog-details")
  getCatalogDetails(@CurrentUser() user: User) {
    return this.catalogService.getCatalogDetails(user);
  }

  /**
   * Get catalog data using public subdomain access
   */
  @Get("catalog-data")
  getCatalogBySubdomain(
    @Query("subdomain") subdomain: string,
    @Headers("x-forwarded-for") clientIp: string
  ) {
    return this.catalogService.getCatalogBySubdomain(subdomain, clientIp);
  }

  /**
   * Update catalog data for the authenticated user by stage
   */
  @UseGuards(AuthGuard)
  @Patch("update-subdomain")
  updateSubdomain(@CurrentUser() user: User, @Body() body: SubdomainDto) {
    return this.catalogService.updateSubdomain(user, body);
  }
  /**
   * Find User is ready to create catalog or status of catalog
   */
  @UseGuards(AuthGuard)
  @Get("catalog-status")
  getUserStatusInCatalog(@CurrentUser() user: User) {
    return this.catalogService.getUserStatusInCatalog(user);
  }
  /**
   * Find User's subdomain
   */
  @UseGuards(AuthGuard)
  @Get("catalog-subdomain")
  getSubdomain(@CurrentUser() user: User) {
    return this.catalogService.getSubdomain(user);
  }

  /**
   * Create a new catalog for the authenticated user
   */
  @Post("create-enquiry")
  addEnquiry(@Body() body: EnquiryCreateDto, @Query("id") id: string) {
    return this.catalogService.addEnquiry(body, id);
  }
  /**
   * Update catalog data for the authenticated user by stage
   */
  @Patch("catalog-impression")
  catalogImpression(
    @Body() body: {},
    @Query("subdomain") subdomain: string,
    @Headers("x-forwarded-for") clientIp: string
  ) {
    return this.catalogService.catalogImpression(body, subdomain, clientIp);
  }
  /**
   * Find Other Suppliers matches industry category
   */
  @Get("other-suppliers")
  getOtherSuppliers(
    @Query("subdomain") subdomain: string,
    @Query("page") page: number,
    @Query("limit") limit: number
  ) {
    return this.catalogService.getOtherSuppliers(subdomain, page, limit);
  }
  /**
   * Find  Product Groups
   */
  @Get("product-groups")
  getProductGroups(@Query("subdomain") subdomain: string) {
    return this.catalogService.getProductGroups(subdomain);
  }
}
