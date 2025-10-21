import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SubCategory, SubCategorySchema } from "src/schema/categories/subCategory.schema";
import { FaqListSchema, ProductCategory } from "src/schema/faqs/faqs.schema";
import { Filters, FiltersSchema } from "src/schema/filters/filters.schema";
import {
  LiveProduct,
  LiveProductSchema,
} from "src/schema/liveProduct/liveProduct.schema";
import { UtilityModule } from "../utility/utility.module";
import { LiveProductController } from "./live-product.controller";
import { LiveProductService } from "./live-product.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: LiveProduct.name, schema: LiveProductSchema },
        { name: Filters.name, schema: FiltersSchema },
        { name: ProductCategory.name, schema: FaqListSchema },
        { name: SubCategory.name, schema: SubCategorySchema },
      ],
      "app"
    ),
    UtilityModule,
  ],
  controllers: [LiveProductController],
  providers: [LiveProductService],
})
export class LiveProductModule { }
