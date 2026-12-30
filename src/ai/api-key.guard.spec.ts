import type { ExecutionContext } from "@nestjs/common";
import { ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";
import { ApiKeyGuard } from "./api-key.guard.js";

function konteksDenganHeader(header: Record<string, string | undefined>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers: header }),
    }),
  } as ExecutionContext;
}

function config(token: string | undefined): ConfigService {
  return { get: () => token } as ConfigService;
}

describe("ApiKeyGuard", () => {
  it("meloloskan token x-api-key yang cocok", () => {
    const guard = new ApiKeyGuard(config("rahasia-uji"));
    const hasil = guard.canActivate(
      konteksDenganHeader({ "x-api-key": "rahasia-uji" }),
    );

    expect(hasil).toBe(true);
  });

  it("menolak dengan 401 bila header tidak ada atau salah", () => {
    const guard = new ApiKeyGuard(config("rahasia-uji"));

    expect(() => guard.canActivate(konteksDenganHeader({}))).toThrow(
      UnauthorizedException,
    );
    expect(() =>
      guard.canActivate(konteksDenganHeader({ "x-api-key": "token-lain" })),
    ).toThrow(UnauthorizedException);
  });

  it("menolak dengan 503 bila AI_ACCESS_TOKEN belum diatur", () => {
    const guard = new ApiKeyGuard(config(undefined));

    expect(() =>
      guard.canActivate(konteksDenganHeader({ "x-api-key": "apa-saja" })),
    ).toThrow(ServiceUnavailableException);
  });
});
