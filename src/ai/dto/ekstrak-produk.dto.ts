import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class EkstrakProdukDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "teks harus berupa teks" })
  @IsNotEmpty({ message: "teks wajib diisi" })
  @MaxLength(500, { message: "teks maksimal 500 karakter" })
  teks!: string;
}
