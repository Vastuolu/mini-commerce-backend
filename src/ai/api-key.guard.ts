import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";

function samaAman(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  if (bufferA.length !== bufferB.length) {
    return false;
  }

  return timingSafeEqual(bufferA, bufferB);
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const tokenServer = this.config.get<string>("AI_ACCESS_TOKEN")?.trim();

    if (!tokenServer) {
      throw new ServiceUnavailableException(
        "Akses layanan AI belum dikonfigurasi di server.",
      );
    }

    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers["x-api-key"];
    const tokenKlien = Array.isArray(header) ? header[0] : header;

    if (!tokenKlien || !samaAman(tokenKlien, tokenServer)) {
      throw new UnauthorizedException(
        "Akses ditolak. Sertakan header x-api-key yang valid.",
      );
    }

    return true;
  }
}
