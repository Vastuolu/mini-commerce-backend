import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ProdukModule } from "./produk/produk.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { AiModule } from "./ai/ai.module.js";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, ProdukModule, AiModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
