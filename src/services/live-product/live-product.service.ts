// import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
// import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { RFQCategoryTypeEnum } from "src/enum/liveProducts.enum";
import { GlobalPayload } from "src/interface/common";
import { faqCategoryList } from "src/interface/liveProduct/productForm.interface";
import { SubCategoryDocument } from "src/schema/categories/subCategory.schema";
import { ProductCategory, ProductFAQListDocument, SubCategory } from "src/schema/faqs/faqs.schema";
import {
  Filters,
  FiltersDocument,
  FiltersValue,
} from "src/schema/filters/filters.schema";
import {
  LiveProduct,
  LiveProductDocument,
} from "src/schema/liveProduct/liveProduct.schema";
import { ExchangeRateService } from "../utility/exchange-rate.service";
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
import {
  // SubCategorySupplierListPipeLine,
  buildProductDetailPipeline,
  CategoryListPipeline,
  OfferListPipeLine,
  ProductListPipeLine,
  SearchProductListPipeLine,
  SupplierListPipeLine
} from "./entities/query_pipes";
@Injectable()
export class LiveProductService {
  constructor(

    @InjectModel(SubCategory.name, "app")
    private subcategoryModel: Model<SubCategoryDocument>,
    // @InjectModel(ProductCategory.name, "app")
    // private productCategoryModel: Model<ProductCategoryDocument>,
    @InjectModel(LiveProduct.name, "app")
    private liveProductModel: Model<LiveProductDocument>,
    @InjectModel(Filters.name, "app")
    private filtersModel: Model<FiltersDocument>,
    @InjectModel(ProductCategory.name, "app")
    private productCategoryModel: Model<ProductFAQListDocument>,
    private exchangeRateService: ExchangeRateService,
  ) { }

  async getLiveProducts(
    payload: GlobalPayload<any, ProductListDto>
  ): Promise<any> {
    const { query } = payload;
    const pageNumber = Number(query?.page) ?? 1;
    const limitNumber = Number(query?.limit) ?? 10;
    const skip = (pageNumber - 1) * limitNumber;
    const currencyCode = query?.currencyCode || "INR";

    const { dataQuery, countPipeline } = ProductListPipeLine({
      query,
      skip,
      limitNumber,
    });
    const [products, countResult] = await Promise.all([
      this.liveProductModel.aggregate(dataQuery).exec(),
      this.liveProductModel.aggregate(countPipeline).exec(),
    ]);
    if (!products || !countResult) {
      throw new HttpException(
        {
          message: "Fetching Products list failed",
          statusCode: 500,
          error: "Fetching Products list failed",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    const totalCount = countResult?.[0]?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limitNumber);
    const paginatedResults = products ?? [];

    const result = await Promise.all(
      paginatedResults.map((product) => {
        return this.exchangeRateService.convertProductPricing(
          product,
          currencyCode
        );
      })
    );
    return {
      statusCode: 201,
      message: "Live products fetched successfully",
      result: {
        listData: result,
        totalPages,
        currentPage: pageNumber,
        totalListCount: countResult,
      },
    };
  }

  async getFAQListProducts(
    payload: GlobalPayload<any, FaqListDto>
  ): Promise<any> {
    try {
      const { query } = payload;

      let collectionModule;

      if (query?.type === RFQCategoryTypeEnum.pc) {
        collectionModule = this.productCategoryModel;
      }
      else if (query?.type === RFQCategoryTypeEnum.sc) {
        collectionModule = this.subcategoryModel;
      }
      // else {
      //   return {
      //     statusCode: 400,
      //     message: "Invalid category type. Allowed values: 'pc' or 'sc'",
      //   };
      // }

      const document = await collectionModule.findOne(
        { uniqueId: query?.categoryId },
        { 'seoContent.by_lang.en.faqs': 1 }
      ).lean();

      if (!document) {
        return {
          statusCode: 404,
          message: "No category found for the given ID.",
        };
      }

      const faqs = (document?.seoContent?.by_lang?.en?.faqs || []).map((faq: faqCategoryList) => ({
        question: faq?.question,
        answer: faq?.answer_html
      }));

      return {
        statusCode: 200,
        message: "Category list fetched successfully",
        result: {
          faqs,
        }
      }
    } catch (error) {

      return {
        statusCode: 500,
        message: "Something went wrong",
        error: error
      }
    }

  }

  async getSearchProductsList(
    payload: GlobalPayload<any, SearchProductListDto>
  ): Promise<any> {
    const { query } = payload;
    const pageNumber = Number(query?.page) ?? 1;
    const limitNumber = Number(query?.limit) ?? 5;
    const skip = (pageNumber - 1) * limitNumber;
    const { pipeline, countPipeline } = SearchProductListPipeLine({
      // const pipeline = SearchProductListPipeLine({
      query: {
        search: query?.search || "",
        page: pageNumber,
        limit: limitNumber,
      },
      skip,
      limitNumber,
    });
    // const [aggregationResult] = await this.liveProductModel
    //   .aggregate(pipeline)
    //   .exec();
    const [products, countResult] = await Promise.all([
      this.liveProductModel.aggregate(pipeline).exec(),
      this.liveProductModel.aggregate(countPipeline).exec(),
    ]);

    const totalCount = countResult?.[0]?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limitNumber);
    const paginatedResults = products ?? [];
    // const totalCount = aggregationResult?.totalCount?.[0]?.count ?? 0;
    // const totalPages = Math.ceil(totalCount / limitNumber);
    // const paginatedResults = aggregationResult?.paginatedResults ?? [];

    if (paginatedResults.length === 0) {
      return {
        statusCode: 201,
        message: "No products found",
        result: [],
      };
    }

    return {
      statusCode: 201,
      message: "Search products fetched successfully",
      result: {
        listData: paginatedResults,
        totalPages,
        currentPage: pageNumber,
        totalListCount: totalCount,
      },
    };
  }

  async getFiltersList(
    payload: GlobalPayload<any, FiltersListDto>
  ): Promise<any> {
    const { query } = payload;

    const filtersList = await this.filtersModel
      .find({
        $or: [
          { type: query?.type },
          ...(query?.mappedId ? [{ mappedId: query.mappedId }] : []),
        ],
      })
      .exec();

    let totalFilters: Array<FiltersValue> = [];

    for (let index = 0; index < filtersList.length; index++) {
      if (
        !filtersList[index].filters ||
        filtersList[index].filters.length === 0
      )
        continue;
      totalFilters.push(...filtersList[index].filters);
    }

    if (!filtersList) {
      throw new HttpException(
        {
          message: "Fetch Filters list failed",
          statusCode: 500,
          error: "Fetch Filters list failed",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    return {
      statusCode: 201,
      message: `${query?.type ?? ""} Filters Fetched successfully`,
      result: totalFilters,
    };
  }

  async getOfferList(
    payload: GlobalPayload<any, ProductListDto>
  ): Promise<any> {
    const { query, param } = payload;
    const pageNumber = Number(query?.page) ?? 1;
    const limitNumber = Number(query?.limit) ?? 10;
    const skip = (pageNumber - 1) * limitNumber;
    const currencyCode = query?.currencyCode || "INR";

    // if (!param?._id) {
    //   throw new BadRequestException("Category ID is required.");
    // }
    const pipeline = OfferListPipeLine({
      query,
      skip,
      limitNumber,
    });
    // console.log("pipeline", pipeline);

    const [aggregationResult] = await this.liveProductModel
      .aggregate(pipeline)
      .exec();
    const paginatedResults = aggregationResult?.paginatedResults ?? [];
    const totalCount = aggregationResult?.totalCount?.[0]?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limitNumber);

    if (!aggregationResult) {
      throw new HttpException(
        {
          message: "Fetch Buying Request failed",
          statusCode: 500,
          error: "Fetch Request upload failed",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    const result = await Promise.all(
      paginatedResults.map((product) => {
        return this.exchangeRateService.convertProductPricing(
          product,
          currencyCode
        );
      })
    );
    return {
      statusCode: 201,
      message: "Offer Products Fetched successfully",
      result: {
        listData: result,
        totalPages,
        currentPage: pageNumber,
        totalListCount: totalCount,
      },
    };
  }

  async getSuppliersList(
    payload: GlobalPayload<any, SupplierListDto>
  ): Promise<any> {
    const { query, param } = payload;
    const pageNumber = Number(query?.page) ?? 1;
    const limitNumber = Number(query?.limit) ?? 10;
    const skip = (pageNumber - 1) * limitNumber;
    const { dataQuery, countPipeline } = SupplierListPipeLine({
      query,
      skip,
      limitNumber,
    });

    const [products, countResult] = await Promise.all([
      this.liveProductModel.aggregate(dataQuery).exec(),
      this.liveProductModel.aggregate(countPipeline).exec(),
    ]);

    if (!products || !countResult) {
      throw new HttpException(
        {
          message: "Fetching Suppliers list failed",
          statusCode: 500,
          error: "Fetching Suppliers list failed",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    const paginatedResults = products ?? [];
    const totalCount = countResult?.[0]?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limitNumber);
    return {
      statusCode: 201,
      message: "Suppliers Fetched successfully",
      result: {
        listData: paginatedResults,
        totalPages,
        currentPage: pageNumber,
        totalListCount: totalCount,
      },
    };
  }

  // async getSubCategoryProductList(payload: GlobalPayload<any>): Promise<any> {
  //   const { query, param } = payload;
  //   // const pipeline: any[] = [];
  //   const pageNumber = Number(query?.page) ?? 1;
  //   const limitNumber = Number(query?.limit) ?? 10;
  //   const skip = (pageNumber - 1) * limitNumber;

  //   // if (!param?._id) {
  //   //   throw new BadRequestException("Category ID is required.");
  //   // }
  //   const pipeline = SubCategorySupplierListPipeLine({
  //     id: param._id,
  //     skip,
  //     limitNumber,
  //   });
  //   console.log("pipeline", pipeline);
  //   const [aggregationResult] = await this.liveProductModel
  //     .aggregate(pipeline)
  //     .exec();
  //   const paginatedResults = aggregationResult?.paginatedResults ?? [];
  //   const totalCount = aggregationResult?.totalCount?.[0]?.count ?? 0;
  //   const totalPages = Math.ceil(totalCount / limitNumber);

  //   if (!aggregationResult) {
  //     throw new HttpException(
  //       {
  //         message: "Fetch Buying Request failed",
  //         statusCode: 500,
  //         error: "Fetch Request upload failed",
  //         errorCode: 201002,
  //       },
  //       HttpStatus.INTERNAL_SERVER_ERROR
  //     );
  //   }
  //   return {
  //     statusCode: 201,
  //     message: "Offer Products Fetched successfully",
  //     result: {
  //       listData: paginatedResults,
  //       totalPages,
  //       currentPage: pageNumber,
  //       totalListCount: totalCount,
  //     },
  //   };
  // }

  async getLiveProduct(
    payload: GlobalPayload<UniqueIdDto, CurrencyDto>
  ): Promise<any> {
    const { param, query } = payload;

    const [ProductResult] = await this.liveProductModel.aggregate(
      buildProductDetailPipeline(param?._id ?? "")
    );
    // console.log("ProductResult", ProductResult);
    if (!ProductResult) {
      return {
        statusCode: 404,
        message: "No product found",
        result: [],
      };
    }

    // if (ProductResult?.productImage?.length > 0) {
    //   ProductResult.productImage = await Promise.all(
    //     ProductResult?.productImage?.map(async (img) => {
    //       if (!img?.src) {
    //         return img
    //       }

    //       const command = new GetObjectCommand({
    //         Bucket: "pepupload",
    //         Key: img.src,
    //         ResponseContentDisposition: "inline",
    //       });

    //       const signedUrl = await getSignedUrl(this.s3Client, command, {
    //         expiresIn: 3600, // 1 hour
    //       });

    //       return { ...img, src: signedUrl };
    //     })
    //   );
    // }

    const result = await this.exchangeRateService.convertProductPricing(
      ProductResult,
      query?.currencyCode ?? "INR"
    );

    return {
      statusCode: 201,
      message: "Product fetch successfully",
      result,
    };
  }

  async updateAnalyticsShare(
    payload: GlobalPayload<any, UniqueIdDto>
  ): Promise<any> {
    const { param } = payload;
    const _id = param._id;

    const updateAnalytics = await this.liveProductModel.updateOne(
      { uniqueId: _id },
      { $inc: { [`analytics.shares`]: 1 } }
    );
    return {
      statusCode: 201,
      message: ` View Updated Successfully`,
      result: updateAnalytics,
    };
  }

  async updateAnalytics(
    payload: GlobalPayload<any, UniqueIdDto>
  ): Promise<any> {
    const { param } = payload;
    const _id = param._id;
    // console.log("_id", _id);
    const updateAnalytics = await this.liveProductModel.updateOne(
      { uniqueId: _id },
      { $inc: { [`analytics.views`]: 1 } }
    );
    return {
      statusCode: 201,
      message: ` View Updated Successfully`,
      result: updateAnalytics,
    };
  }

  async getProductCategoryList(payload: GlobalPayload<any, ProductCategoryDto>): Promise<any> {

    const { query } = payload;

    console.log("Query pdt ", query)
    const pageNumber = Number(query?.page) ?? 1;
    const limitNumber = Number(query?.limit) ?? 10;
    const skip = (pageNumber - 1) * limitNumber;

    const { dataQuery, countPipeline } = CategoryListPipeline({
      query,
      skip,
      limitNumber,
    });

    const [productCategories, countResult] = await Promise.all([
      this.subcategoryModel.aggregate(dataQuery).exec(),
      this.subcategoryModel.aggregate(countPipeline).exec(),
    ]);

    if (!productCategories || !countResult) {
      throw new HttpException(
        {
          message: "Fetching Product categories failed",
          statusCode: 500,
          error: "Fetching Product categories failed",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    const paginatedResults = productCategories ?? [];
    const totalCount = countResult?.[0]?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limitNumber);
    return {
      statusCode: 201,
      message: "Product Categories successfully",
      result: {
        listData: paginatedResults,
        totalPages,
        currentPage: pageNumber,
        totalListCount: totalCount,
      },
    };
  }
}
