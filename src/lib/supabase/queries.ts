import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  ArtikelRow,
  BerandaRow,
  LokasiPentingRow,
  UmkmKatalogItem,
  UmkmRow,
  WisataRow,
} from "@/types/database";

export const DEFAULT_BERANDA: BerandaRow = {
  id: "utama",
  judul_hero: "Harmoni Alam Pedesaan, Karya Tangan, dan Gotong Royong Warga",
  deskripsi_hero:
    "Padukuhan Trosari 1 menghadirkan keteduhan bentang alam perbukitan, sentra kerajinan anyaman Cahana Craft, serta ruang berkumpul bersejarah di bawah naungan Pohon Beringin Besar.",
  foto_hero_url:
    "https://lh3.googleusercontent.com/aida/ALJJyrABgVEeGJOJTmCBEYRTmwestimPRCHXLtX0NvVIWCJNrYqpeRD8mloUbG3Kc8BwkDPsJqc6TRK99zjTKqrmorgiy59FFPVX4vlYaP1LSGyP1CuHBaPyWpY2sXOCHt9dM1O0DIP7JXQSS1TqBNB1F8rq_rzww6SvKsJjDWtTHCnndQDGKhTReOhA48BNKm66AqqKfRdjmx7DBmfFufVPSrrseMFNvJrLnmWQXQ4doTCcFOGO7ZeD",
  foto_hero_alt:
    "Pemandangan pagi hari di Padukuhan Trosari 1 dengan hamparan hijau dan rumah warga",
};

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

export async function getBerandaHero(): Promise<{
  data: BerandaRow;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEFAULT_BERANDA, error: "Konfigurasi Supabase belum tersedia." };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("beranda")
      .select("*")
      .eq("id", "utama")
      .maybeSingle();

    if (error) {
      return { data: DEFAULT_BERANDA, error: error.message };
    }

    if (!data) {
      return { data: DEFAULT_BERANDA, error: null };
    }

    const row = data as Partial<BerandaRow>;
    return {
      data: {
        id: row.id || "utama",
        judul_hero: row.judul_hero || DEFAULT_BERANDA.judul_hero,
        deskripsi_hero: row.deskripsi_hero || DEFAULT_BERANDA.deskripsi_hero,
        foto_hero_url: row.foto_hero_url || DEFAULT_BERANDA.foto_hero_url,
        foto_hero_alt: row.foto_hero_alt || DEFAULT_BERANDA.foto_hero_alt,
        updated_at: row.updated_at,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: DEFAULT_BERANDA,
      error: err instanceof Error ? err.message : "Gagal memuat data beranda.",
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
