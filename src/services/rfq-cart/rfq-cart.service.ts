import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { GlobalPayload, MongoId } from "src/interface/common";
import {
  CreateRfqCart,
  ListQuery,
  UpdateRfqCart,
} from "src/interface/rfq/rfqCart.interface";
import {
  LiveProduct,
  LiveProductDocument,
} from "src/schema/liveProduct/liveProduct.schema";
import { RfqCart, RfqCartDocument } from "src/schema/rfqCart/rfqCartSchema";
import { ExchangeRateService } from "../utility/exchange-rate.service";
import { buildRfqCartPipeline } from "./entities/query_pipes";

@Injectable()
export class RfqCartService {
  constructor(
    @InjectModel(RfqCart.name, "app")
    private rfqCartModel: Model<RfqCartDocument>,
    @InjectModel(LiveProduct.name, "app")
    private liveProductModel: Model<LiveProductDocument>,
    private exchangeRateService: ExchangeRateService
  ) {}

  async create(payload: GlobalPayload<MongoId, CreateRfqCart>): Promise<any> {
    const { body, param } = payload;
    const createdBy = new Types.ObjectId(param?._id);
    const productId = new Types.ObjectId(body.productId);
    const existingCart = await this.rfqCartModel.findOne({
      createdBy,
      productId,
      isActive: true,
    });
    if (existingCart) {
      throw new HttpException(
        {
          message: "RFQ cart already exists for this product",
          statusCode: 500,
          error: "RFQ cart already exists for this product",
          errorCode: 201002,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
    const product = await this.liveProductModel
      .findById(productId)
      .select("variants");
    if (!product) {
      throw new HttpException(
        {
          message: "Product not found",
          statusCode: HttpStatus.NOT_FOUND,
        },
        HttpStatus.NOT_FOUND
      );
    }

    const availableVariants = (product?.variants || [])?.filter(
      (variant) => variant.available
    );

    const newCart = new this.rfqCartModel({
      createdBy,
      productId,
      selectedVariants: body.selectedVariants,
      variants: availableVariants,
      totalOrderQuantity: body?.totalOrderQuantity,
    });

    const saved = await newCart.save();

    return {
      statusCode: 201,
      message: "RFQ cart created successfully",
      result: saved,
    };
  }

  async update(payload: GlobalPayload<MongoId, UpdateRfqCart>): Promise<any> {
    const { param, body } = payload;

    const updateData: any = {};

    if (body.selectedVariants) {
      updateData.selectedVariants = body.selectedVariants;
    }

    if (body.totalOrderQuantity !== undefined) {
      updateData.totalOrderQuantity = body.totalOrderQuantity;
    }

    const updated = await this.rfqCartModel.findOneAndUpdate(
      { _id: param?._id, isActive: true },
      { $set: updateData },
      { new: true }
    );

    if (!updated) {
      throw new HttpException(
        {
          message: "RFQ cart not found or inactive",
          statusCode: 404,
        },
        404
      );
    }

    return {
      statusCode: 200,
      message: "RFQ cart updated successfully",
      result: updated,
    };
  }

  async list(payload: GlobalPayload<MongoId, ListQuery>): Promise<any> {
    console.log("payload", payload);
    const createdById = new Types.ObjectId(payload?.param?._id);
    const rfqType = payload.query?.rfq || "short";
    const currencyCode = payload.query?.currencyCode || "IND";
    console.log("rfqType", rfqType);

    const pipeline = buildRfqCartPipeline({
      createdBy: createdById,
      rfqType,
    });
    const data = await this.rfqCartModel.aggregate(pipeline).exec();
    const result = await Promise.all(
      data.map(async (rfqCart) => {
        const productInfo =
          await this.exchangeRateService.convertProductPricing(
            rfqCart?.productInfo,
            currencyCode
          );
        return {
          ...rfqCart,
          productInfo,
        };
      })
    );

    return {
      statusCode: 200,
      message: "RFQ fetched successfully",
      result,
    };
  }

  async count(payload: GlobalPayload<MongoId>): Promise<any> {
    console.log("payload", payload);
    const createdById = new Types.ObjectId(payload?.param?._id);
    const count = await this.rfqCartModel.countDocuments({
      createdBy: createdById,
      isActive: true,
    });
    return {
      statusCode: 200,
      message: "RFQ fetched successfully",
      result: count,
    };
  }

  async remove(payload: GlobalPayload<MongoId>): Promise<any> {
    console.log("payload", payload);
    const { param } = payload;
    const rfqCartId = param?._id;

    const deleted = await this.rfqCartModel.findByIdAndDelete(rfqCartId);

    if (!deleted) {
      throw new HttpException(
        {
          message: "RFQ Cart not found",
          statusCode: HttpStatus.NOT_FOUND,
        },
        HttpStatus.NOT_FOUND
      );
    }

    return {
      statusCode: 200,
      message: "RFQ Cart removed successfully",
      result: deleted,
    };
  }
}
