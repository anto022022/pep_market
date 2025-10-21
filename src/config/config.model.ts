/* eslint-disable prettier/prettier */
export class ConfigModel {
  port: number;
  environment: string;
  mongoHost: string;
  email: string;
  pass: string;
  mailHost: string;
  mailFrom: string;
  companyMail: string;
  atSecret: string;
  atExpiry: string;
  rtSecret: string;
  rtExpiry: string;
  clientIdSecret: string | Buffer;
  registration_url: string;
  contentGenerationUrl: string;
  exchangeRateApiKey: string;
  notificationServiceHost: string;
  notificationServicePort: number;
}
