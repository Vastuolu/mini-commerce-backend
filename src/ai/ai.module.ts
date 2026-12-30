import { Module } from "@nestjs/common";
import { AiController } from "./ai.controller.js";
import { AiService } from "./ai.service.js";
import { ApiKeyGuard } from "./api-key.guard.js";

@Module({
  controllers: [AiController],
  providers: [AiService, ApiKeyGuard],
})
export class AiModule {}
