import { Injectable } from "@nestjs/common";
import * as dotenv from "dotenv";
import * as fs from "fs";
import { ConfigModel } from "./config.model";

@Injectable()
export class ConfigService {
  envConfig: ConfigModel = new ConfigModel();

  constructor(private filePath: string) {
    this.setValuesFromEnvironment();
  }
  private setValuesFromEnvironment() {
    if (
      process.env.NODE_ENV === "production" ||
      process.env.NODE_ENV === "staging"
    ) {
      this.envConfig = {
        port: +process.env.PORT!,
        mongoHost: process.env.MONGO_HOST!,
        email: process.env.EMAIL!,
        pass: process.env.PASS!,
        mailHost: process.env.MAILHOST!,
        mailFrom: process.env.MAIL_FROM!,
        clientIdSecret: process.env.CLIENT_ID_SECRET!,
        companyMail: process.env.COMPANY_MAIL!,
        environment: process.env.NODE_ENV!,
        atSecret: process.env.ATSECRET!,
        atExpiry: process.env.ATEXPIRY!,
        rtSecret: process.env.RTSECRET!,
        rtExpiry: process.env.RTEXPIRY!,
        registration_url: process.env.REGISTRATION_REDIRECTION_URL!,
        contentGenerationUrl: process.env.CONTENT_GENERATION_URL!,
        exchangeRateApiKey: process.env.EXCHANGE_RATE_API_KEY!,
        notificationServiceHost: process.env.NOTIFICATION_SERVICE_HOST!,
        notificationServicePort: +process.env.NOTIFICATION_SERVICE_PORT!,
      };
    } else {
      const devConfig = dotenv.parse(fs.readFileSync(this.filePath));
      this.envConfig = {
        port: +devConfig["PORT"],
        environment: devConfig["NODE_ENV"],
        mongoHost: devConfig["MONGO_HOST"],
        email: devConfig["EMAIL"],
        pass: devConfig["PASS"],
        mailHost: devConfig["MAIL_HOST"],
        mailFrom: devConfig["MAIL_FROM"],
        clientIdSecret: devConfig["CLIENT_ID_SECRET"],
        // mailTransport: devConfig['MAIL_TRANSPORT'],
        companyMail: devConfig["COMPANY_MAIL"],
        atSecret: devConfig["AT_SECRET"],
        atExpiry: devConfig["AT_EXPIRY"],
        rtSecret: devConfig["RT_SECRET"],
        rtExpiry: devConfig["RT_EXPIRY"],
        registration_url: devConfig["REGISTRATION_REDIRECTION_URL"],
        contentGenerationUrl: devConfig["CONTENT_GENERATION_URL"],
        exchangeRateApiKey: devConfig["EXCHANGE_RATE_API_KEY"],
        notificationServiceHost: devConfig["NOTIFICATION_SERVICE_HOST"],
        notificationServicePort: +devConfig["NOTIFICATION_SERVICE_PORT"],
      };
    }
  }
}
