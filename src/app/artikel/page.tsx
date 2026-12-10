import type { Metadata } from "next";
import { getArtikelList } from "@/lib/supabase/queries";
import { ArtikelClient } from "./ArtikelClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artikel — Padukuhan Trosari 1",
  description:
    "Liputan kegiatan warga, perkembangan UMKM lokal, dan catatan pelestarian budaya di Padukuhan Trosari 1.",
};

export default async function ArtikelPage() {
  const { data, error } = await getArtikelList();
  return <ArtikelClient items={data} error={error} />;
}
