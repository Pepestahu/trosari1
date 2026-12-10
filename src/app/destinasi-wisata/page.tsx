import type { Metadata } from "next";
import { getWisataList } from "@/lib/supabase/queries";
import { DestinasiWisataClient } from "./DestinasiWisataClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Destinasi Wisata — Padukuhan Trosari 1",
  description:
    "Jelajahi destinasi wisata alam dan edukasi di Padukuhan Trosari 1: Embung Tirta Trosari, Gardu Pandang Bukit Trosari, dan Sendang Kahuripan.",
};

export default async function DestinasiWisataPage() {
  const { data, error } = await getWisataList();
  return <DestinasiWisataClient items={data} error={error} />;
}
