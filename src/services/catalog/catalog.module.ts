/**
 * CatalogModule
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */
// -------------------------------------------
// NestJS Core & Utility Modules
// -------------------------------------------
import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule } from "@nestjs/mongoose";

// -------------------------------------------
// Controllers
// -------------------------------------------
import { CatalogController } from "./catalog.controller";

// -------------------------------------------
// Services
// -------------------------------------------
import { CatalogService } from "./catalog.service";

// -------------------------------------------
// Mongoose Schemas
// -------------------------------------------
import {
  BusinessProfile,
  BusinessProfileSchema,
} from "src/schema/business-profile/businessProfile.schema";
import { Catalog, CatalogSchema } from "src/schema/catalog/catalog.schema";
import { Enquiry, EnquirySchema } from "src/schema/enquiries/enquiries.schema";
import {
  LiveProduct,
  LiveProductSchema,
} from "src/schema/liveProduct/liveProduct.schema";
import {
  SalesProduct,
  SalesProductSchema,
} from "src/schema/product/product.schema";
import {
  SalesProductGroup,
  SalesProductGroupSchema,
} from "src/schema/product/productGroup.schema";
import { User, UserSchema } from "src/schema/user.schema";
import { MicroservicesModule } from 'src/microservices/microservices.module';
import { MicroserviceTransporter } from 'src/transporters/microserviceTransporter';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: BusinessProfile.name, schema: BusinessProfileSchema },
        { name: Catalog.name, schema: CatalogSchema },
        { name: Enquiry.name, schema: EnquirySchema },
        { name: LiveProduct.name, schema: LiveProductSchema },
        { name: SalesProduct.name, schema: SalesProductSchema },
        { name: SalesProductGroup.name, schema: SalesProductGroupSchema },
        { name: User.name, schema: UserSchema },
      ],
      "app"
    ),
    JwtModule.register({
      secret: process.env.CLIENT_ID_SECRET,
      signOptions: { expiresIn: "1h" },
    }),
    MicroservicesModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService, MicroserviceTransporter],
})
export class CatalogModule {}
