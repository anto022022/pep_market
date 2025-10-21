import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";

import { MongooseModule } from "@nestjs/mongoose";
import ConfigServiceModule from "./config/config.module";
import { ConfigService } from "./config/config.service";
import { LiveProductModule } from "./services/live-product/live-product.module";
import { ReviewsModule } from "./services/reviews/reviews.module";
import { RfqCartModule } from "./services/rfq-cart/rfq-cart.module";
import { UtilityModule } from "./services/utility/utility.module";
import { CatalogModule } from "./services/catalog/catalog.module";
import { MicroservicesModule } from "./microservices/microservices.module";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async (configService: ConfigService) => ({
        uri: configService.envConfig.mongoHost,
      }),
      inject: [ConfigService],
      connectionName: "app",
    }),
    LiveProductModule,
    CatalogModule,
    ConfigServiceModule,
    ReviewsModule,
    RfqCartModule,
    MicroservicesModule,
    UtilityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
