export const KATEGORI_PRODUK = [
  "Smartphone",
  "Laptop",
  "Tablet",
  "Aksesoris",
  "Audio",
  "Kamera",
] as const;

export const KATEGORI_FALLBACK = "Aksesoris";
export const NAMA_FALLBACK = "Produk Tanpa Nama";

export interface ProdukDrafAI {
  nama: string;
  harga: number;
  kategori: string;
  deskripsi: string;
}

export interface HasilNormalisasiProduk {
  data: ProdukDrafAI;
  peringatan: string[];
}

function potongTeks(teks: string, maksimal: number): string {
  return teks.length > maksimal ? teks.slice(0, maksimal).trim() : teks;
}

function parseAngkaDesimal(teks: string): number | null {
  const bersih = teks.replace(/\s+/g, "");

  if (!bersih) {
    return null;
  }

  if (bersih.includes(",") && bersih.includes(".")) {
    return Number(bersih.replace(/\./g, "").replace(",", "."));
  }

  if (bersih.includes(",")) {
    return Number(bersih.replace(",", "."));
  }

  return Number(bersih);
}

function parseHarga(nilai: unknown): number | null {
  if (typeof nilai === "number") {
    return Number.isSafeInteger(nilai) && nilai >= 0 ? nilai : null;
  }

  if (typeof nilai !== "string") {
    return null;
  }

  const teks = nilai.trim().toLowerCase();

  if (!teks) {
    return null;
  }

  const satuan = teks.match(/^(?:rp\.?\s*)?([\d.,]+)\s*(juta|ribu|jt|rb)\b/);

  if (satuan) {
    const angka = parseAngkaDesimal(satuan[1]);
    const pengali =
      satuan[2] === "juta" || satuan[2] === "jt" ? 1_000_000 : 1_000;

    if (angka === null || !Number.isFinite(angka)) {
      return null;
    }

    const hasil = Math.round(angka * pengali);
    return Number.isSafeInteger(hasil) && hasil >= 0 ? hasil : null;
  }

  const tanpaMataUang = teks.replace(/^rp\.?\s*/, "").replace(/\s+/g, "");
  const ribuan = /^\d{1,3}([.,]\d{3})+$/.test(tanpaMataUang)
    ? tanpaMataUang.replace(/[.,]/g, "")
    : tanpaMataUang;

  if (!/^\d+$/.test(ribuan)) {
    return null;
  }

  const angka = Number(ribuan);
  return Number.isSafeInteger(angka) && angka >= 0 ? angka : null;
}

function bersihkanKarakterKontrol(teks: string, izinkanBarisBaru: boolean): string {
  let hasil = "";

  for (const karakter of teks) {
    const kode = karakter.charCodeAt(0);
    const barisBaru = karakter === "\n" || karakter === "\r" || karakter === "\t";
    const kontrol = kode < 32 || kode === 127;

    if (!kontrol || (izinkanBarisBaru && barisBaru)) {
      hasil += karakter;
    } else {
      hasil += " ";
    }
  }

  return hasil;
}

function normalisasiNama(nilai: unknown): string | null {
  if (typeof nilai !== "string") {
    return null;
  }

  const nama = bersihkanKarakterKontrol(nilai, false).trim();
  return nama ? potongTeks(nama, 120) : null;
}

function normalisasiKategori(nilai: unknown): string | null {
  if (typeof nilai !== "string") {
    return null;
  }

  const dicari = nilai.trim().toLowerCase();
  return (
    KATEGORI_PRODUK.find((kategori) => kategori.toLowerCase() === dicari) ??
    null
  );
}

function normalisasiDeskripsi(nilai: unknown): string | null {
  if (typeof nilai !== "string") {
    return null;
  }

  const deskripsi = bersihkanKarakterKontrol(nilai, true)
    .replace(/\r\n?/g, "\n")
    .trim();
  return deskripsi ? potongTeks(deskripsi, 1000) : null;
}

export function normalisasiProduk(
  mentah: unknown,
  teksAsli = "",
): HasilNormalisasiProduk {
  const peringatan: string[] = [];
  const objek =
    mentah !== null && typeof mentah === "object" && !Array.isArray(mentah)
      ? (mentah as Record<string, unknown>)
      : null;

  if (!objek) {
    peringatan.push(
      "Balasan AI bukan objek JSON yang valid, semua field memakai fallback.",
    );
  }

  const sumber = objek ?? {};

  let nama = normalisasiNama(sumber.nama);

  if (nama === null) {
    peringatan.push("nama tidak valid, memakai fallback.");
    const potongan = potongTeks(
      teksAsli.trim().replace(/\s+/g, " "),
      80,
    );
    nama = potongan || NAMA_FALLBACK;
  }

  const harga = parseHarga(sumber.harga);

  if (harga === null) {
    peringatan.push("harga tidak valid, memakai 0.");
  }

  const kategori = normalisasiKategori(sumber.kategori);

  if (kategori === null) {
    peringatan.push(`kategori tidak valid, memakai ${KATEGORI_FALLBACK}.`);
  }

  const kategoriFinal = kategori ?? KATEGORI_FALLBACK;

  let deskripsi = normalisasiDeskripsi(sumber.deskripsi);

  if (deskripsi === null) {
    peringatan.push("deskripsi tidak valid, memakai deskripsi bawaan.");
    deskripsi = `${nama} adalah produk kategori ${kategoriFinal}.`;
  }

  return {
    data: {
      nama,
      harga: harga ?? 0,
      kategori: kategoriFinal,
      deskripsi,
    },
    peringatan,
  };
}
