import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import {
  ExchangeRate,
  ExchangeRateSchema,
} from "src/schema/utilitySchema/exchange-rate.schema";
import { ExchangeRateService } from "./exchange-rate.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [{ name: ExchangeRate.name, schema: ExchangeRateSchema }],
      "app"
    ),
  ],
  providers: [ExchangeRateService],
  exports: [ExchangeRateService],
})
export class UtilityModule {}
