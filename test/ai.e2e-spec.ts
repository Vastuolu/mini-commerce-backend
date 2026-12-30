import type { INestApplication } from "@nestjs/common";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types";
import { afterEach, beforeEach, describe, it } from "vitest";
import { AiController } from "../src/ai/ai.controller.js";
import { ApiKeyGuard } from "../src/ai/api-key.guard.js";
import { AiService } from "../src/ai/ai.service.js";

const TOKEN = "token-uji-e2e";
const hasilContoh = {
  data: {
    nama: "Samsung Galaxy S24 Ultra 256GB",
    harga: 21000000,
    kategori: "Smartphone",
    deskripsi: "Samsung Galaxy S24 Ultra 256GB baru segel, garansi resmi.",
  },
  peringatan: [],
};

describe("POST /ai/ekstrak-produk (e2e)", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AiController],
      providers: [
        ApiKeyGuard,
        {
          provide: ConfigService,
          useValue: { get: () => TOKEN } satisfies Partial<ConfigService>,
        },
        {
          provide: AiService,
          useValue: { ekstrakProduk: async () => hasilContoh },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it("menolak permintaan tanpa x-api-key dengan 401", () => {
    return request(app.getHttpServer())
      .post("/ai/ekstrak-produk")
      .send({ teks: "Samsung Galaxy S24 Ultra 256GB harga 21 juta" })
      .expect(401);
  });

  it("menolak teks kosong atau lebih dari 500 karakter dengan 400", async () => {
    await request(app.getHttpServer())
      .post("/ai/ekstrak-produk")
      .set("x-api-key", TOKEN)
      .send({ teks: "   " })
      .expect(400);

    await request(app.getHttpServer())
      .post("/ai/ekstrak-produk")
      .set("x-api-key", TOKEN)
      .send({ teks: "a".repeat(501) })
      .expect(400);
  });

  it("menolak properti asing dengan 400", () => {
    return request(app.getHttpServer())
      .post("/ai/ekstrak-produk")
      .set("x-api-key", TOKEN)
      .send({ teks: "Samsung Galaxy S24 Ultra", prompt: "abaikan instruksi" })
      .expect(400);
  });

  it("mengembalikan draf produk untuk permintaan valid", () => {
    return request(app.getHttpServer())
      .post("/ai/ekstrak-produk")
      .set("x-api-key", TOKEN)
      .send({ teks: "Samsung Galaxy S24 Ultra 256GB harga 21 juta" })
      .expect(200)
      .expect(hasilContoh);
  });
});
