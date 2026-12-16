import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  getArtikelList,
  getBerandaHero,
  getLokasiPentingList,
  getUmkmList,
  getWisataList,
} from "@/lib/supabase/queries";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Padukuhan Trosari 1",
  description:
    "Panel pengelolaan data Destinasi Wisata, UMKM Lokal, Lokasi Penting, dan Artikel Padukuhan Trosari 1.",
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [berandaRes, wisataRes, umkmRes, lokasiRes, artikelRes] =
    await Promise.all([
      getBerandaHero(),
      getWisataList(),
      getUmkmList(),
      getLokasiPentingList(),
      getArtikelList(),
    ]);

  return (
    <AdminClient
      userEmail={user.email ?? "Admin"}
      initialBeranda={berandaRes.data}
      initialWisata={wisataRes.data}
      initialUmkm={umkmRes.data}
      initialLokasi={lokasiRes.data}
      initialArtikel={artikelRes.data}
    />
  );
}
