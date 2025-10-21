import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./pipes/global-exception";
import { ConfigService } from "./config/config.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.envConfig.port ?? 8881;
  await app.listen(port);
  console.log("Markets service listening to port", port);
  app.useGlobalFilters(new GlobalExceptionFilter());
}
bootstrap();
