import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import {
  LiveProduct,
  LiveProductSchema,
} from "src/schema/liveProduct/liveProduct.schema";
import { RfqCart, RfqCartSchema } from "src/schema/rfqCart/rfqCartSchema";
import { UtilityModule } from "../utility/utility.module";
import { RfqCartController } from "./rfq-cart.controller";
import { RfqCartService } from "./rfq-cart.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: RfqCart.name, schema: RfqCartSchema },
        { name: LiveProduct.name, schema: LiveProductSchema },
      ],

      "app"
    ),
    UtilityModule,
  ],
  controllers: [RfqCartController],
  providers: [RfqCartService],
})
export class RfqCartModule {}
