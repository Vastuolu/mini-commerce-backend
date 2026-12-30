import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const originEnv =
    config.get<string>("CORS_ORIGIN") ?? "http://localhost:5173";
  const daftarOrigin = originEnv
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
  const origin = daftarOrigin.includes("*")
    ? true
    : daftarOrigin.length > 0
      ? daftarOrigin
      : ["http://localhost:5173"];

  app.enableCors({
    origin,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-api-key"],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableShutdownHooks();
  const port = Number(config.get<string>("PORT") ?? 3000);
  const host = config.get<string>("HOST") ?? "0.0.0.0";
  await app.listen(port, host);
}
await bootstrap();
