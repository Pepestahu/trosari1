import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  ArtikelRow,
  LokasiPentingRow,
  UmkmKatalogItem,
  UmkmRow,
  WisataRow,
} from "@/types/database";

export interface QueryResult<T> {
  data: T[];
  error: string | null;
}

function normalizeKatalog(raw: unknown): UmkmKatalogItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object")
    )
    .map((item) => ({
      nama: String(item.nama ?? item.name ?? ""),
      harga: String(item.harga ?? item.price ?? ""),
      foto_url: String(item.foto_url ?? item.img ?? item.image ?? ""),
    }))
    .filter((item) => item.nama.trim().length > 0);
}

export async function getWisataList(): Promise<QueryResult<WisataRow>> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: "Konfigurasi Supabase belum tersedia." };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("wisata")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    return { data: (data ?? []) as WisataRow[], error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Gagal memuat data wisata.",
    };
  }
}

export async function getUmkmList(): Promise<QueryResult<UmkmRow>> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: "Konfigurasi Supabase belum tersedia." };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("umkm")
      .select("*")
      .order("unggulan", { ascending: false })
      .order("created_at", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    const normalized: UmkmRow[] = (data ?? []).map((row) => ({
      ...(row as UmkmRow),
      unggulan: Boolean(row.unggulan),
      katalog: normalizeKatalog(row.katalog),
    }));

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Gagal memuat data UMKM.",
    };
  }
}

export async function getLokasiPentingList(): Promise<
  QueryResult<LokasiPentingRow>
> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: "Konfigurasi Supabase belum tersedia." };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("lokasi_penting")
      .select("*")
      .order("unggulan", { ascending: false })
      .order("created_at", { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    const normalized: LokasiPentingRow[] = (data ?? []).map((row) => ({
      ...(row as LokasiPentingRow),
      unggulan: Boolean(row.unggulan),
    }));

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error
          ? err.message
          : "Gagal memuat data lokasi penting.",
    };
  }
}

export async function getArtikelList(
  limit?: number
): Promise<QueryResult<ArtikelRow>> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: "Konfigurasi Supabase belum tersedia." };
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from("artikel")
      .select("*")
      .order("created_at", { ascending: false });

    if (typeof limit === "number") {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      return { data: [], error: error.message };
    }

    return { data: (data ?? []) as ArtikelRow[], error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : "Gagal memuat data artikel.",
    };
  }
}

const BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

const BULAN_PANJANG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function formatTanggalIndonesia(
  isoDate?: string,
  short = false
): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const day = parsed.getUTCDate();
  const monthIdx = parsed.getUTCMonth();
  const year = parsed.getUTCFullYear();
  const monthName = short ? BULAN_PENDEK[monthIdx] : BULAN_PANJANG[monthIdx];
  return `${day} ${monthName} ${year}`;
}

export function buildWhatsappUrl(noWa: string, namaUsaha: string): string {
  const digits = noWa.replace(/\D/g, "");
  if (!digits) return "";
  const text = encodeURIComponent(
    `Halo ${namaUsaha} Trosari 1, saya ingin bertanya tentang produk Anda.`
  );
  return `https://wa.me/${digits}?text=${text}`;
}
