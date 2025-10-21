/**
 * CatalogService
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */
// -------------------------------------------
// NestJS Core Utilities
// -------------------------------------------
import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
// -------------------------------------------
// Mongoose ODM
// -------------------------------------------
import mongoose, { Model, Types } from "mongoose";

// -------------------------------------------
// Schemas & Mongoose Documents
// -------------------------------------------

import {
  BusinessProfile,
  BusinessProfileDocument,
} from "src/schema/business-profile/businessProfile.schema";
import { Catalog, CatalogDocument } from "src/schema/catalog/catalog.schema";
import {
  Enquiry,
  EnquiryDocument,
} from "src/schema/enquiries/enquiries.schema";
import {
  LiveProduct,
  LiveProductDocument,
} from "src/schema/liveProduct/liveProduct.schema";
import {
  SalesProduct,
  SalesProductDocument,
} from "src/schema/product/product.schema";
import {
  SalesProductGroup,
  SalesProductGroupDocument,
} from "src/schema/product/productGroup.schema";
import { User, UserDocument } from "src/schema/user.schema";

// -------------------------------------------
// Qury Pipes
// -------------------------------------------
import {
  buildProductGroupPipeline,
  buildProductListAggregationPipeline,
} from "./entities/query_pipes";
// -------------------------------------------
// Data Transfer Objects (DTOs)
// -------------------------------------------
import { CreateCatalogDto, EnquiryCreateDto } from "./dto/create-catalog.dto";
import { SubdomainDto } from "./dto/update-catalog.dto";

// -------------------------------------------
// Utility Services
// -------------------------------------------
import { SubDomainGenerator } from "src/utility/subDomainGenerator";

// -------------------------------------------
// Interfaces
// -------------------------------------------
import { ClientProxy } from "@nestjs/microservices";
import {
  BUSINESS_PROFILE_REQUIRED_STAGE,
  VerifyStatus,
} from "src/interface/businessProfile/businessProfile";
import { MicroserviceTransporter } from "src/transporters/microserviceTransporter";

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
interface GroupObj {
  _id: string;
  groupName: string;
}
@Injectable()
export class CatalogService {
  constructor(
    @InjectModel(BusinessProfile.name, "app")
    private businessProfileModel: Model<BusinessProfileDocument>,
    @InjectModel(Catalog.name, "app")
    private catalogModel: Model<CatalogDocument>,
    @InjectModel(Enquiry.name, "app")
    private enquiryModel: Model<EnquiryDocument>,
    @InjectModel(LiveProduct.name, "app")
    private liveProductModel: Model<LiveProductDocument>,
    @InjectModel(SalesProduct.name, "app")
    private salesProductModel: Model<SalesProductDocument>,
    @InjectModel(SalesProductGroup.name, "app")
    private salesProductGroupModel: Model<SalesProductGroupDocument>,
    @Inject("NOTIFICATION_SERVICE")
    private readonly notificationService: ClientProxy,
    private readonly microserviceTransporter: MicroserviceTransporter,
    @InjectModel(User.name, "app")
    private readonly userModel: Model<UserDocument>
  ) { }

  async createCatalog(user: User, body: CreateCatalogDto) {
    try {
      if (!body.ownerName) {
        throw new HttpException(
          {
            message: "Catalog creation failed",
            statusCode: 400,
            error: "Missing legalName — cannot generate subdomain.",
            errorCode: 400001,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      const existingCatalog = await this.catalogModel.findOne({
        userId: user._id,
      });
      if (existingCatalog) {
        throw new HttpException(
          {
            message: "Catalog creation failed",
            statusCode: 400,
            error: "Catalog already exists for this user.",
            errorCode: 400002,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
      // Generate unique subdomain
      const userBusinessProfile = await this.businessProfileModel.findOne(
        {
          createdBy: user._id,
        },
        {
          businessName: 1,
        }
      );
      const subDomainId = await SubDomainGenerator(
        userBusinessProfile?.businessName
          ? userBusinessProfile?.businessName
          : body.ownerName,
        this.catalogModel
      );
      body.subDomain = subDomainId;
      body.catalogStage = {
        homepage: "completed",
        products: "active",
      };

      await this.catalogModel.create({
        ...body,
        createdBy: user._id,
        businessOf: user?.businessId,
        isCatalogPublished: true, // Default to true on creation
        status: "approved",
      });
      return {
        message: "Catalog created successfully",
      };
    } catch (error) {
      console.error("Catalog creation failed:", error);
      throw new HttpException(
        {
          message: "Catalog creation failed",
          statusCode: 500,
          error: error?.message || "Internal Server Error",
          errorCode: 500001,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
  async updateCatalog(user: User, body: any, stage: string) {
    try {
      const catalog = await this.catalogModel.findOne({
        createdBy: user._id,
      });

      if (!catalog) {
        return {
          statusCode: 400,
          message: "Error updating catalog",
          error: `No Catalog is available for this user.`,
        };
      }
      if (stage === "homepage") {
        const payload = Object.assign({}, body, {
          catalogStage: {
            ...(catalog.catalogStage || {}),
            homepage: "completed",
          },
        });

        await this.catalogModel.updateOne(
          { _id: catalog._id },
          { $set: payload }
        );
        return {
          statusCode: 200,
          message: "Catalog updated successfully",
        };
      }
      if (stage === "products") {
        const payload = Object.assign(
          {},
          {
            catalogStage: {
              ...(catalog.catalogStage || {}),
              products: "completed",
            },
          }
        );

        await this.catalogModel.updateOne(
          { _id: catalog._id },
          { $set: payload }
        );
        return {
          statusCode: 200,
          message: "Catalog updated successfully",
        };
      }
      return {
        statusCode: 400,
        message: "Error updating catalog",
        error: `${stage} stage is Not available`,
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Error updating catalog",
        error: error.message,
      };
    }
  }

  async getCatalogFormDetails(user: any, stage: string) {
    const userId = user._id;

    if (!userId) {
      throw new Error("Invalid user object: userId not found");
    }
    const catalog = await this.catalogModel.findOne({ createdBy: userId });
    console.log("catalog", catalog);
    if (!catalog) {
      // Prefill from business profile if available
      const currentBusinessProfile = await this.businessProfileModel
        .findOne(
          { createdBy: userId },
          {
            _id: 1,
            createdBy: 1,
            businessName: 1,
            businessType: 1,
            legalBusinessName: 1,
            legalOwnerName: 1,
            industry: 1,
            businessTypeSpecific: 1,
          }
        )
        .lean();
      const homepageData: any = {};
      if (currentBusinessProfile) {
        homepageData.ownerName = currentBusinessProfile.legalOwnerName || "";
        homepageData.businessType = currentBusinessProfile.businessType || "";
        homepageData.industry = currentBusinessProfile.industry || {};
        homepageData.businessTypeSpecific =
          currentBusinessProfile.businessTypeSpecific || [];
      }
      return {
        statusCode: 204,
        message: "Catalog Not Available. Fetching Business Profile",
        result: {
          formData: homepageData,
        },
      };
    }
    if (stage === "homepage") {
      const homepageData = {
        ownerName: catalog.ownerName ?? "",
        businessType: catalog.businessType ?? "",
        businessTypeSpecific: catalog.businessTypeSpecific ?? [],
        industry: catalog.industry ?? "",
      };
      return {
        statusCode: 200,
        message: "Catalog fetched successfully",
        result: {
          formData: homepageData,
          subDomain: catalog?.subDomain,
        },
      };
    }
    if (stage === "products") {
      return {
        statusCode: 200,
        message: "Catalog fetched successfully",
        result: {
          subDomain: catalog?.subDomain,
        },
      };
    }
    throw new HttpException(
      {
        message: "Invalid stage provided",
        statusCode: 400,
        error: "Invalid stage provided",
        errorCode: 400001,
      },
      HttpStatus.BAD_REQUEST
    );
  }

  async getCatalogStage(user: User) {
    const catalog = await this.catalogModel.findOne({ createdBy: user._id });
    if (!catalog) {
      return {
        statusCode: 204,
        message: "Catalogs Stage fetched successfully",
        result: { stageStatus: { homepage: "active", products: "pending" } },
      };
    }
    const { catalogStage } = catalog;
    return {
      statusCode: 200,
      message: "Catalogs Stage fetched successfully",
      result: { stageStatus: catalogStage },
    };
  }
  async getProductList(user: User, query: FetchList) {
    const { sort_by, order, search, page, limit, status } = query;
    const user_id = user?._id;
    const sortField = sort_by ?? "createdAt";
    const sortOrder = order?.toString() === "1" ? 1 : -1;
    const pageNumber = Number(page) ?? 1;
    const limitNumber = Number(limit) ?? 10;

    const userMatch: Record<string, any> = {
      createdBy:
        typeof user_id === "string"
          ? new mongoose.Types.ObjectId(user_id)
          : user_id,
    };
    const queryMatch: Record<string, any> = {
      productName: { $regex: search, $options: "i" },
    };
    if (status === "draft") {
      queryMatch.isDraft = true;
    } else if (status === "archive") {
      queryMatch.isArchived = true;
    }

    const aggregationPipeline = buildProductListAggregationPipeline({
      userMatch,
      queryMatch,
      sortField,
      sortOrder,
      pageNumber,
      limitNumber,
    });
    const [[result], count] = await Promise.all([
      this.liveProductModel
        .aggregate(aggregationPipeline)
        .collation({ locale: "en", strength: 2 }),
      this.liveProductModel
        .find({ ...userMatch, ...queryMatch })
        .countDocuments(),
    ]);

    return {
      statusCode: 201,
      message: "Products fetched successfully",
      result: {
        listData: {
          result: result.paginatedResults,
          totalPages: Math.ceil(count / limitNumber),
          currentPage: pageNumber,
          totalListCount: count,
        },
        totalItems: result.totalItems?.[0]?.count ?? 0,
        totalDrafted: result.totalDrafted?.[0]?.count ?? 0,
        totalArchived: result.totalArchived?.[0]?.count ?? 0,
      },
    };
  }
  async getCatalogDetails(user: User) {
    try {
      const catalog = await this.catalogModel.findOne({ createdBy: user?._id });
      // console.log("catalog::", catalog);
      if (!catalog) {
        return {
          statusCode: 204,
          message: "Catalogs Not Found",
        };
      }
      const responseBody = catalog.toObject();
      return {
        statusCode: 200,
        message: "Catalogs Data successfully",
        result: responseBody,
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Catalog Data Error",
        error: error.message,
      };
    }
  }
  async getCatalogBySubdomain(
    subdomain: string,
    clientIp: string
    // expiryHours?: number
  ) {
    try {
      const catalog = await this.catalogModel.findOne({
        subDomain: subdomain,
      });

      if (!catalog) {
        return {
          statusCode: 404,
          message: "Catalog Not Found",
        };
      }

      // Ensure viewedIPs array exists
      if (!Array.isArray(catalog.viewedIPs)) {
        catalog.viewedIPs = [];
      }

      const now = new Date();
      let alreadyViewed = false;
      const expiryHours = undefined; // update the expiry later
      if (expiryHours && expiryHours > 0) {
        const expiryDate = new Date(
          now.getTime() - expiryHours * 60 * 60 * 1000
        );
        alreadyViewed = catalog.viewedIPs.some(
          (entry) =>
            entry.ip === clientIp && new Date(entry.viewedAt) >= expiryDate
        );
      } else {
        alreadyViewed = catalog.viewedIPs.some(
          (entry) => entry.ip === clientIp
        );
      }

      if (!alreadyViewed) {
        catalog.viewedIPs.push({ ip: clientIp, viewedAt: now });
        catalog.views += 1;
        await catalog.save();
      }
      // check the type of catalog
      const responseBody = catalog.toObject();
      const catalogType: any = subdomain === "rahul-store" ? "premium" : "free";

      return {
        statusCode: 200,
        message: "Catalog Data retrieved successfully",
        result: { ...responseBody, catalogType },
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Catalog Data Error",
        error: error.message,
      };
    }
  }

  /**
   * Update API for sub domain update
   */
  async updateSubdomain(user: User, body: SubdomainDto) {
    try {
      const { subDomain } = body;
      const userId: any = user?._id;

      // Find existing subdomain (if any)
      const existingCatalog = await this.catalogModel.findOne({ subDomain });

      // If subdomain exists and does not belong to current user, return conflict
      if (existingCatalog && !existingCatalog.createdBy.equals(userId)) {
        return {
          statusCode: 409,
          errorCode: 409001,
          message: "Subdomain already exists",
        };
      }

      // If it's the same subdomain already assigned to the user
      if (existingCatalog && existingCatalog.createdBy.equals(userId)) {
        return {
          statusCode: 200,
          message: "Subdomain unchanged (same as current).",
        };
      }

      // Update subdomain
      const updateResult = await this.catalogModel.updateOne(
        { createdBy: userId },
        { $set: { subDomain } }
      );

      if (updateResult.modifiedCount > 0) {
        return {
          statusCode: 200,
          message: "Subdomain updated successfully",
          result: updateResult,
        };
      }

      return {
        statusCode: 304,
        message: "No changes made to subdomain.",
      };
    } catch (error) {
      console.error("Subdomain update failed:", error);

      return {
        statusCode: 500,
        message: "Error updating subdomain.",
        error: error?.message || "Unexpected error",
      };
    }
  }

  /**
   * Find User is ready to create catalog or status of catalog
   */
  async getUserStatusInCatalog(user: any) {
    try {
      // 1. Find If Catalog exists for this user
      const catalog = await this.catalogModel.findOne({
        createdBy: new Types.ObjectId(user?._id),
      });
      if (catalog) {
        return {
          statusCode: 200,
          result: {
            isCatalogComplete: true,
            isBusinessProfileComplete: true,
            isKYCCompleted: true,
            isKYBCompleted: true,
            isProductAdded: true,
          },
          message: "Catalog exists for this user.",
        };
      }
      // 2. No Catalog for this user so lets check is user eligible so first check business profile status
      const businessProfile = await this.businessProfileModel.findOne(
        { createdBy: new Types.ObjectId(user._id) },
        {
          stageStatus: 1,
          IdentityVerifyStatus: 1,
          BusinessVerifyStatus: 1,
          kycStatus: 1,
        }
      );

      if (!businessProfile) {
        return {
          statusCode: 404,
          message: "Business profile not found",
          error: "NOT_FOUND",
        };
      }
      const responseObj: any = {};
      const stageStatus = businessProfile.stageStatus || {};
      const isBusinessProfileComplete = BUSINESS_PROFILE_REQUIRED_STAGE.every(
        (stage) => stageStatus[stage] === "completed"
      );
      const fieldsToCheck = [
        "firstName",
        "lastName",
        "middleName",
        "jobTitle",
        "profilePic",
        "dateOfBirth",
        "nationalIdNo",
        "nationalIdType",
        "personalAddress",
        "workPhoneNo",
        "WhatsAppNo",
        "workEmail",
      ] as const;

      const isProfileComplete = fieldsToCheck.every((field) => {
        const value = user[field];
        return value !== undefined && value !== null && value !== "";
      });
      responseObj.isBusinessProfileComplete = isBusinessProfileComplete;
      // responseObj.isProfileComplete = isProfileComplete;
      // 3. Check KYB and KYC Completed
      const isKYCCompleted =
        businessProfile?.kycStatus === VerifyStatus.COMPLETED &&
          businessProfile?.IdentityVerifyStatus === VerifyStatus.COMPLETED
          ? true
          : false;
      const isKYBCompleted =
        businessProfile?.BusinessVerifyStatus === VerifyStatus.COMPLETED
          ? true
          : false;
      responseObj.isKYCCompleted = isKYCCompleted;
      responseObj.isKYBCompleted = isKYBCompleted;
      // 4. Check User added their products
      const userHasProduct = !!(await this.liveProductModel.exists({
        createdBy: user?._id,
      }));
      if (userHasProduct) {
        responseObj.isProductAdded = true;
      } else {
        responseObj.isProductAdded = false;
      }
      const isAllCompleted = isAllComplete(responseObj);
      responseObj.isAllCompleted = isAllCompleted;
      // helper function
      function isAllComplete(statusObj: Record<string, boolean>): boolean {
        return Object.values(statusObj).every(Boolean);
      }
      return {
        statusCode: 200,
        result: responseObj,
        message: "Success",
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Error",
        error: error.message,
      };
    }
  }
  /**
   * Find User's subdomain
   */
  async getSubdomain(user: any) {
    try {
      // 1. Find If Catalog exists for this user
      const catalog = await this.catalogModel.findOne({
        createdBy: new Types.ObjectId(user?._id),
      });
      if (catalog) {
        return {
          statusCode: 200,
          result: {
            subDomain: catalog.subDomain,
          },
          message: "Catalog exists for this user.",
        };
      } else {
        return {
          statusCode: 404,
          message: "Catalog not available for this user",
        };
        // throw new HttpException(
        //   {
        //     message: "Catalog not found",
        //     statusCode: 404,
        //     error: "Catalog not available for this user",
        //     errorCode: 404001,
        //   },
        //   HttpStatus.NOT_FOUND
        // );
      }
    } catch (error) {
      return {
        statusCode: 500,
        message: "Internal Server Error",
        error: error.message,
      };
      // throw new HttpException(
      //   {
      //     message: "Subdomain fetch failed",
      //     statusCode: 500,
      //     error: error?.message || "Internal Server Error",
      //   },
      //   HttpStatus.INTERNAL_SERVER_ERROR
      // );
    }
  }
  /**
   * Add entry in Enquiry
   */

  async addEnquiry(body: EnquiryCreateDto, id: string) {
    try {
      const { email, mobile, message, name, country } = body;

      // Optional: Validate ObjectId
      if (id && !Types.ObjectId.isValid(id)) {
        return {
          statusCode: 400,
          message: "Invalid catalog ID",
          errorCode: 400001,
        };
      }
      console.log("id", id);
      // Step 1: Check if enquiry already exists
      if (id) {
        const existing = await this.enquiryModel.findOne({
          $or: [
            { email: email.toLowerCase().trim() },
            {
              "mobile.countryCode": mobile?.countryCode,
              "mobile.number": mobile?.number,
            },
          ],
          ...(id && { catalogId: new Types.ObjectId(id) }),
        });

        if (existing) {
          return {
            statusCode: 200,
            message: "Already enquired",
          };
        }
      }

      const catalog = await this.catalogModel.findOne({ _id: id });
      if (!catalog) {
        return {
          statusCode: 404,
          message: "Catalog Not Found",
        };
      }
      const user = await this.userModel.findOne({ _id: catalog.createdBy });
      if (!user) {
        return {
          statusCode: 404,
          message: "User Not Found",
        };
      }
      // Step 2: Create new enquiry
      await this.enquiryModel.create({
        name,
        email,
        mobile,
        country,
        message,
        catalogId: id ? new Types.ObjectId(id) : undefined,
      });
      if (user.email) {
        const emailContext = {
          seller: catalog.ownerName,
          subject: `New Enquiry from your Catalog`,
          enquiryData: {
            name,
            email,
            mobile,
            country,
            message,
          },
        };
        await this.microserviceTransporter.sendRequest(
          this.notificationService,
          { cmd: "send-dynamic-email" },
          {
            body: {
              template: "send-catalog-enquiry",
              subject: `New Enquiry from your Catalog`,
              to: [{ email: user.email }],

              context: emailContext,
            },
          }
        );
      } else {
        console.log("User email not found");
      }
      return {
        statusCode: 201,
        message: "Enquiry submitted successfully",
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Internal Server Error",
        error: error.message,
        errorCode: 500001,
      };
    }
  }
  /**
   * Add entry in Enquiry
   */
  async catalogImpression(body: {}, subdomain: string, clientIp: string) {
    try {
      const catalog = await this.catalogModel.findOne({
        subDomain: subdomain,
      });

      if (!catalog) {
        return {
          statusCode: 404,
          message: "Catalog Not Found",
        };
      }

      // Ensure impressionIPs array exists
      if (!Array.isArray(catalog.impressionIPs)) {
        catalog.impressionIPs = [];
      }

      const now = new Date();
      let alreadyViewed = false;
      const expiryHours = undefined; // update the expiry later
      if (expiryHours && expiryHours > 0) {
        const expiryDate = new Date(
          now.getTime() - expiryHours * 60 * 60 * 1000
        );
        alreadyViewed = catalog.impressionIPs.some(
          (entry) =>
            entry.ip === clientIp && new Date(entry.updatedAt) >= expiryDate
        );
      } else {
        alreadyViewed = catalog.impressionIPs.some(
          (entry) => entry.ip === clientIp
        );
      }

      if (!alreadyViewed) {
        catalog.impressionIPs.push({ ip: clientIp, updatedAt: now });
        catalog.impression += 1;
        await catalog.save();
        return {
          statusCode: 201,
          message: "Impression Added",
        };
      }
      return {
        statusCode: 304,
        message: "Already Impression available",
      };
    } catch (error) {
      return {
        statusCode: 500,
        message: "Internal Server Error",
        error: error.message,
        errorCode: 500001,
      };
    }
  }

  /**
   * Find Other Suppliers matches industry category
   */
  async getOtherSuppliers(subdomain: string, page = 1, limit = 10) {
    if (!subdomain) {
      throw new HttpException(
        {
          message: "Subdomain is required",
          statusCode: 400,
          error: "Invalid input",
          errorCode: 400001,
        },
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      // 1. Find catalog
      const catalog = await this.catalogModel
        .findOne({ subDomain: subdomain }, { createdBy: 1, industry: 1 })
        .lean();

      if (!catalog) {
        throw new HttpException(
          {
            message: "Catalog not found",
            statusCode: 404,
            error: "Fetch other suppliers failed",
            errorCode: 404001,
          },
          HttpStatus.NOT_FOUND
        );
      }

      // 2. Get current business profile
      const currentBusinessProfile = await this.businessProfileModel
        .findOne(
          { createdBy: catalog.createdBy },
          {
            _id: 1,
            createdBy: 1,
            businessName: 1,
            legalBusinessName: 1,
            legalOwnerName: 1,
            logo: 1,
            location: 1,
          }
        )
        .lean();

      if (!currentBusinessProfile) {
        throw new HttpException(
          {
            message: "Business profile not found",
            statusCode: 404,
            error: "Fetch other suppliers failed",
            errorCode: 404002,
          },
          HttpStatus.NOT_FOUND
        );
      }

      // 3. Fetch suppliers in same industry
      const allSuppliers = await this.businessProfileModel
        .find({
          "industry._id": catalog.industry?._id,
          _id: { $ne: currentBusinessProfile._id },
        })
        .lean();

      if (!allSuppliers.length) {
        return this.buildResponse(
          [],
          0,
          page,
          limit,
          "No other suppliers found"
        );
      }

      // 🔹 Fetch catalogs of these suppliers (createdBy matches)
      const supplierCreatedByIds = allSuppliers.map((s) => s.createdBy);
      const supplierCatalogs = await this.catalogModel
        .find(
          { createdBy: { $in: supplierCreatedByIds } },
          { createdBy: 1, isCatalogPublished: 1, subDomain: 1 }
        )
        .lean();

      const catalogMap = new Map(
        supplierCatalogs.map((c) => [c.createdBy.toString(), c])
      );

      // 4. Get products grouped by supplier
      const productsBySupplier = await this.liveProductModel.aggregate([
        { $match: { createdBy: { $in: supplierCreatedByIds } } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$createdBy",
            products: {
              $push: {
                productName: "$productName",
                skuCode: "$skuCode",
                image: { $arrayElemAt: ["$productImage", 0] }, // first image
                countryOfOrigin: "$countryOfOrigin",
                industry: "$category",
              },
            },
          },
        },
        { $project: { products: { $slice: ["$products", 3] } } },
      ]);

      const productMap = new Map(
        productsBySupplier.map((p) => [p._id.toString(), p.products])
      );

      function yearsFromCurrentYear(input: unknown): number | undefined {
        const currentYear = new Date().getFullYear();
        let year: number;

        if (typeof input === "number" && Number.isFinite(input)) {
          year = Math.trunc(input);
        } else if (
          typeof input === "string" &&
          /^[+-]?\d+$/.test(input.trim())
        ) {
          year = Number(input.trim());
        } else if (input instanceof Date && !Number.isNaN(input.getTime())) {
          year = input.getFullYear();
        } else {
          return 0;
        }
        if (currentYear - year === currentYear) {
          return undefined;
        }
        return currentYear - year === 0 ? undefined : currentYear - year;
      }

      // 5. Attach products + catalog info
      const suppliersWithProducts = allSuppliers
        .map((supplier) => {
          const catalogInfo = catalogMap.get(supplier.createdBy.toString());

          return {
            supplierId: supplier._id,
            businessName:
              supplier.businessName || supplier.legalBusinessName || "",
            legalBusinessName: supplier.legalBusinessName,
            legalOwnerName: supplier.legalOwnerName,
            companyLogo: supplier.companyLogo || null,
            businessLocation: supplier.businessLocation || null,
            topProducts: productMap.get(supplier.createdBy.toString()) || [],
            years: yearsFromCurrentYear(supplier.yearOfEstablishment),

            // 🔹 Extra fields from catalog
            isCatalogPublished: catalogInfo?.isCatalogPublished ?? false,
            subDomain: catalogInfo?.subDomain ?? null,
          };
        })
        .filter((supplier) => supplier.topProducts.length > 0);

      const totalRecords = suppliersWithProducts.length;

      // 6. Paginate after filtering
      const paginatedSuppliers = suppliersWithProducts.slice(
        (page - 1) * limit,
        page * limit
      );

      return this.buildResponse(
        paginatedSuppliers,
        totalRecords,
        page,
        limit,
        "Other suppliers fetched successfully"
      );
    } catch (error) {
      throw new HttpException(
        {
          message: "Failed to fetch other suppliers",
          statusCode: 500,
          error: error?.message || "Internal Server Error",
          errorCode: 500001,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // Helper to structure API response
  private buildResponse(listData, totalRecords, page, limit, message) {
    return {
      statusCode: 200,
      message,
      result: {
        listData,
        pagination: {
          totalPages: Math.ceil(totalRecords / limit),
          currentPage: Number(page),
          totalRecords,
        },
      },
    };
  }

  /**
   * Product Groups
   */
  /**
   * Product Groups
   */
  async getProductGroups(subdomain: string) {
    if (!subdomain) {
      throw new HttpException(
        {
          message: "Subdomain is required",
          statusCode: 400,
          error: "Invalid input",
          errorCode: 400001,
        },
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      // 1. Fetch catalog in lean mode
      const catalog = await this.catalogModel
        .findOne({ subDomain: subdomain }, { createdBy: 1 })
        .lean();

      if (!catalog) {
        throw new HttpException(
          {
            message: "Catalog not found",
            statusCode: 404,
            error: "Fetch Groups failed",
            errorCode: 404001,
          },
          HttpStatus.NOT_FOUND
        );
      }

      // 2. Aggregate groups and filter only those having products
      const aggregationPipeline = buildProductGroupPipeline({
        createdBy: catalog.createdBy.toString(),
      });
      const filteredGroups =
        await this.salesProductGroupModel.aggregate(aggregationPipeline);

      return {
        statusCode: 200,
        message: "Groups fetched successfully",
        result: filteredGroups,
      };
    } catch (error) {
      // log internal details, but return generic error
      console.error("getProductGroups error:", error);

      throw new HttpException(
        {
          message: "Fetch Groups failed",
          statusCode: 500,
          error: "Internal Server Error",
          errorCode: 500001,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
