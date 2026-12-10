import type { Metadata } from "next";
import { getLokasiPentingList } from "@/lib/supabase/queries";
import { LokasiPentingClient } from "./LokasiPentingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lokasi Penting — Padukuhan Trosari 1",
  description:
    "Panduan lokasi penting dan fasilitas umum di Padukuhan Trosari 1: Pohon Beringin Besar (Sultan Ground), Balai Padukuhan, Masjid Al-Ikhlas, dan Sanggar Anyaman.",
};

export default async function LokasiPentingPage() {
  const { data, error } = await getLokasiPentingList();
  return <LokasiPentingClient items={data} error={error} />;
}
