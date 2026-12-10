import type { Metadata } from "next";
import { getUmkmList } from "@/lib/supabase/queries";
import { UmkmLokalClient } from "./UmkmLokalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "UMKM Lokal — Padukuhan Trosari 1",
  description:
    "Katalog produk UMKM lokal Padukuhan Trosari 1: Cahana Craft, Jamu Sekar Sari, Kopi Sangrai Lereng Trosari, dan Anyaman Bambu Pak Wiro.",
};

export default async function UmkmLokalPage() {
  const { data, error } = await getUmkmList();
  return <UmkmLokalClient items={data} error={error} />;
}
