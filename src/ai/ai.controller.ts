import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from "@nestjs/common";
import { AiService } from "./ai.service.js";
import { ApiKeyGuard } from "./api-key.guard.js";
import { EkstrakProdukDto } from "./dto/ekstrak-produk.dto.js";

@Controller("ai")
@UseGuards(ApiKeyGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("ekstrak-produk")
  @HttpCode(HttpStatus.OK)
  ekstrakProduk(@Body() data: EkstrakProdukDto) {
    return this.aiService.ekstrakProduk(data.teks);
  }
}
