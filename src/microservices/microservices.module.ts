import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigService } from "src/config/config.service";
import ConfigServiceModule from "src/config/config.module";

@Module({
  imports: [
    ConfigServiceModule,
    ClientsModule.registerAsync([
      {
        name: "NOTIFICATION_SERVICE",
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.envConfig.notificationServiceHost,
            port: configService.envConfig.notificationServicePort,
          },
        }),
      }
    ]),
  ],
  exports: [ClientsModule],
})
export class MicroservicesModule { }
