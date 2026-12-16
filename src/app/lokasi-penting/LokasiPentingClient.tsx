"use client";

import { useState } from "react";
import { Map, MapPin, Signpost, Trees } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { SmartImage } from "@/components/SmartImage";
import type { LokasiPentingRow } from "@/types/database";

interface LokasiPentingClientProps {
  items: LokasiPentingRow[];
  error: string | null;
}

function getBadgeClass(kategori: string): string {
  const lower = kategori.toLowerCase();
  if (lower.includes("pelayanan")) {
    return "bg-primary-container text-on-primary-container";
  }
  if (lower.includes("edukasi") || lower.includes("karya")) {
    return "bg-secondary-container text-on-secondary-container";
  }
  return "bg-tertiary-container text-on-tertiary-container";
}

function cleanLabel(text: string): string {
  return text.replace(/\s*•\s*/g, ": ");
}

export function LokasiPentingClient({
  items,
  error,
}: LokasiPentingClientProps) {
  const [selected, setSelected] = useState<LokasiPentingRow | null>(null);

  const featured =
    items.find((item) => item.unggulan) ??
    items.find((item) => item.nama_tempat.toLowerCase().includes("beringin")) ??
    items[0] ??
    null;

  const others = featured
    ? items.filter((item) => item.id !== featured.id)
    : [];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      <div className="flex flex-col gap-3 border-b border-outline-variant pb-8">
        <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-primary">
          Lokasi Penting di Trosari 1
        </h1>
        <p className="font-body text-body-lg text-on-surface-subtle max-w-prose text-pretty">
          Panduan fasilitas pelayanan warga, rumah ibadah, serta titik bersejarah Sultan Ground di Padukuhan Trosari 1. Klik kartu untuk melihat preview lokasi dan tautan peta.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface-card border border-outline-variant rounded-md p-8 text-center">
          <p className="font-body text-body-md text-on-surface-muted">
            {error
              ? "Data lokasi penting belum dapat dimuat dari basis data. Periksa hak akses tabel lokasi_penting pada Supabase."
              : "Belum ada data lokasi penting yang ditambahkan."}
          </p>
        </div>
      ) : (
        <>
          {featured ? (
            <section aria-label={`Sorotan Utama ${featured.nama_tempat}`}>
              <button
                type="button"
                onClick={() => setSelected(featured)}
                className="w-full text-left bg-surface-card text-on-surface border border-tertiary/50 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer transition-colors duration-150 ease-out hover:border-primary"
              >
                {featured.foto_url ? (
                  <div className="lg:col-span-6 min-w-0">
                    <SmartImage
                      src={featured.foto_url}
                      alt={featured.nama_tempat}
                      fetchPriority="high"
                      decoding="async"
                      className="w-full h-64 lg:h-full object-cover"
                    />
                  </div>
                ) : null}
                <div
                  className={`${featured.foto_url ? "lg:col-span-6" : "lg:col-span-12"} p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0`}
                >
                  <div className="flex flex-col gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-body text-label-md whitespace-nowrap">
                        <Trees
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cleanLabel(featured.kategori)}</span>
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
                      {featured.nama_tempat}
                    </h2>
                    <p className="font-body text-body-lg text-on-surface-subtle text-pretty">
                      {featured.deskripsi}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant">
                    <span className="font-body text-body-sm text-on-surface-muted whitespace-nowrap">
                      {featured.alamat}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded px-5 py-2.5 bg-tertiary text-on-tertiary font-body text-label-lg whitespace-nowrap">
                      <span>Lihat Preview &amp; Peta</span>
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            </section>
          ) : null}

          {others.length > 0 ? (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Fasilitas &amp; Titik Layanan Warga
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Klik kartu untuk melihat detail alamat patokan dan tautan Google Maps.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {others.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className="text-left h-full bg-surface-card text-on-surface border border-outline-variant rounded-md overflow-hidden flex flex-col cursor-pointer transition-colors duration-150 ease-out hover:border-primary"
                  >
                    {item.foto_url ? (
                      <SmartImage
                        src={item.foto_url}
                        alt={item.nama_tempat}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-52 object-cover"
                      />
                    ) : null}
                    <div className="p-6 flex-1 flex flex-col gap-2">
                      <span
                        className={`inline-flex self-start items-center px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${getBadgeClass(item.kategori)}`}
                      >
                        {cleanLabel(item.kategori)}
                      </span>
                      <h3 className="font-body text-title-lg text-on-surface">
                        {item.nama_tempat}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-subtle line-clamp-3">
                        {item.deskripsi}
                      </p>
                    </div>
                    <div className="w-full px-6 py-4 border-t border-outline-variant flex items-center justify-between text-primary">
                      <span className="font-body text-label-lg whitespace-nowrap">
                        Preview Lokasi
                      </span>
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}

      <ModalDialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        titleId="lokasi-modal-title"
        title={selected?.nama_tempat ?? ""}
        badge={selected ? cleanLabel(selected.kategori) : undefined}
        badgeClassName={selected ? getBadgeClass(selected.kategori) : undefined}
        closeLabel="Tutup preview lokasi"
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
                <Map className="w-4 h-4" aria-hidden="true" />
                <span>Buka Tautan Peta</span>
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
                alt={selected.nama_tempat}
                className="w-full h-64 object-cover rounded-md border border-outline-variant"
              />
            ) : null}
            <p className="font-body text-body-md text-on-surface-subtle leading-relaxed">
              {selected.deskripsi}
            </p>
            <div className="flex items-start gap-3 p-4 rounded-md bg-surface border border-outline-variant">
              <Signpost
                className="w-5 h-5 text-tertiary mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-body text-label-md text-on-surface-muted">
                  Patokan &amp; Akses
                </p>
                <p className="font-body text-body-sm font-bold text-on-surface">
                  {selected.alamat}
                </p>
              </div>
            </div>
          </>
        ) : null}
      </ModalDialog>
    </div>
  );
}
