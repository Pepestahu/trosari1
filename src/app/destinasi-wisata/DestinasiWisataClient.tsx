"use client";

import { useState } from "react";
import { Clock, MapPin, Maximize2, ParkingSquare } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { SmartImage } from "@/components/SmartImage";
import type { WisataRow } from "@/types/database";

interface DestinasiWisataClientProps {
  items: WisataRow[];
  error: string | null;
}

function getBadgeClass(kategori: string): string {
  if (kategori.toLowerCase().includes("panorama")) {
    return "bg-secondary-container text-on-secondary-container";
  }
  return "bg-tertiary-container text-on-tertiary-container";
}

export function DestinasiWisataClient({
  items,
  error,
}: DestinasiWisataClientProps) {
  const [selected, setSelected] = useState<WisataRow | null>(null);

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-10">
      <div className="flex flex-col gap-3 border-b border-outline-variant pb-8">
        <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-primary">
          Destinasi Wisata Trosari 1
        </h1>
        <p className="font-body text-body-lg text-on-surface-subtle max-w-prose text-pretty">
          Temukan sudut-sudut alam yang tenang dan asri di Padukuhan Trosari 1. Klik setiap kartu destinasi untuk melihat foto lebih besar, deskripsi lengkap, dan arah menuju lokasi di peta.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface-card border border-outline-variant rounded-md p-8 text-center">
          <p className="font-body text-body-md text-on-surface-muted">
            {error
              ? "Data destinasi wisata belum dapat dimuat dari basis data. Periksa hak akses tabel wisata pada Supabase."
              : "Belum ada data destinasi wisata yang ditambahkan."}
          </p>
        </div>
      ) : (
        <section
          aria-label="Daftar destinasi wisata"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="text-left h-full bg-surface-card text-on-surface border border-outline-variant rounded-md overflow-hidden flex flex-col cursor-pointer transition-colors duration-150 ease-out hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {item.foto_url ? (
                <SmartImage
                  src={item.foto_url}
                  alt={item.nama}
                  fetchPriority={idx === 0 ? "high" : undefined}
                  loading={idx === 0 ? undefined : "lazy"}
                  decoding="async"
                  className="w-full h-56 object-cover"
                />
              ) : null}
              <div className="p-6 flex-1 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${getBadgeClass(item.kategori)}`}
                  >
                    {item.kategori}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted tabular-nums whitespace-nowrap">
                    {item.jam_buka}
                  </span>
                </div>
                <h2 className="font-body text-title-lg text-on-surface">
                  {item.nama}
                </h2>
                <p className="font-body text-body-md text-on-surface-subtle line-clamp-3">
                  {item.deskripsi}
                </p>
              </div>
              <div className="w-full px-6 py-4 border-t border-outline-variant flex items-center justify-between text-primary">
                <span className="font-body text-label-lg whitespace-nowrap">
                  Lihat Preview Detail
                </span>
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              </div>
            </button>
          ))}
        </section>
      )}

      <ModalDialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        titleId="wisata-modal-title"
        title={selected?.nama ?? ""}
        badge={selected?.kategori}
        badgeClassName={selected ? getBadgeClass(selected.kategori) : undefined}
        closeLabel="Tutup detail wisata"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex items-center justify-center rounded px-4 py-2.5 min-h-[44px] bg-surface-card text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-150 ease-out font-body text-label-lg"
            >
              Tutup
            </button>
            {selected?.maps_url ? (
              <a
                href={selected.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded px-5 py-2.5 min-h-[44px] bg-tertiary text-on-tertiary hover:bg-on-tertiary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Buka Lokasi di Maps</span>
              </a>
            ) : null}
          </>
        }
      >
        {selected ? (
          <>
            {selected.foto_url ? (
              <SmartImage
                src={selected.foto_url}
                alt={selected.nama}
                className="w-full h-72 object-cover rounded-md border border-outline-variant"
              />
            ) : null}
            <p className="font-body text-body-md text-on-surface-subtle leading-relaxed">
              {selected.deskripsi}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-md bg-surface border border-outline-variant">
              <div className="flex items-center gap-2.5">
                <Clock
                  className="w-5 h-5 text-tertiary shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-body text-label-md text-on-surface-muted">
                    Jam Kunjungan
                  </p>
                  <p className="font-body text-body-sm font-bold text-on-surface tabular-nums">
                    {selected.jam_buka}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <ParkingSquare
                  className="w-5 h-5 text-primary shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-body text-label-md text-on-surface-muted">
                    Fasilitas
                  </p>
                  <p className="font-body text-body-sm font-bold text-on-surface">
                    {selected.fasilitas}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </ModalDialog>
    </div>
  );
}
