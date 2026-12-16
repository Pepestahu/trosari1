"use client";

import { useState } from "react";
import { ArrowRight, Award, MessageCircle, Package } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { SmartImage } from "@/components/SmartImage";
import type { UmkmRow } from "@/types/database";

interface UmkmLokalClientProps {
  items: UmkmRow[];
  error: string | null;
}

function getBadgeClass(kategori: string): string {
  const lower = kategori.toLowerCase();
  if (lower.includes("herbal") || lower.includes("kuliner")) {
    return "bg-tertiary-container text-on-tertiary-container";
  }
  if (lower.includes("kopi")) {
    return "bg-primary-container text-on-primary-container";
  }
  return "bg-secondary-container text-on-secondary-container";
}

function toWhatsappHref(noWa: string, namaUsaha: string): string {
  const digits = noWa.replace(/\D/g, "");
  if (!digits) return "";
  const text = encodeURIComponent(
    `Halo ${namaUsaha} Trosari 1, saya ingin bertanya tentang produk Anda.`
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function UmkmLokalClient({ items, error }: UmkmLokalClientProps) {
  const [selected, setSelected] = useState<UmkmRow | null>(null);

  const featured =
    items.find((item) => item.unggulan) ??
    items.find((item) => item.nama_usaha.toLowerCase().includes("cahana")) ??
    items[0] ??
    null;

  const others = featured
    ? items.filter((item) => item.id !== featured.id)
    : [];

  const whatsappHref = selected
    ? toWhatsappHref(selected.no_wa, selected.nama_usaha)
    : "";

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      <div className="flex flex-col gap-3 border-b border-outline-variant pb-8">
        <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-primary">
          UMKM Lokal Padukuhan Trosari 1
        </h1>
        <p className="font-body text-body-lg text-on-surface-subtle max-w-prose text-pretty">
          Dukung perekonomian warga dengan mengenal produk kerajinan tangan dan olahan pangan khas Trosari 1. Klik setiap usaha untuk melihat katalog produk dan menghubungi pengrajin via WhatsApp.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface-card border border-outline-variant rounded-md p-8 text-center">
          <p className="font-body text-body-md text-on-surface-muted">
            {error
              ? "Data UMKM lokal belum dapat dimuat dari basis data. Periksa hak akses tabel umkm pada Supabase."
              : "Belum ada data UMKM lokal yang ditambahkan."}
          </p>
        </div>
      ) : (
        <>
          {featured ? (
            <section aria-label={`Sorotan UMKM Unggulan ${featured.nama_usaha}`}>
              <button
                type="button"
                onClick={() => setSelected(featured)}
                className="w-full text-left bg-surface-card text-on-surface border border-secondary/60 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer transition-colors duration-150 ease-out hover:border-primary"
              >
                {featured.foto_utama_url ? (
                  <div className="lg:col-span-5 min-w-0">
                    <SmartImage
                      src={featured.foto_utama_url}
                      alt={featured.nama_usaha}
                      fetchPriority="high"
                      decoding="async"
                      className="w-full h-64 lg:h-full object-cover"
                    />
                  </div>
                ) : null}
                <div
                  className={`${featured.foto_utama_url ? "lg:col-span-7" : "lg:col-span-12"} p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30 font-body text-label-md whitespace-nowrap">
                        <Award
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Sorotan Utama: {featured.kategori}</span>
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
                      {featured.nama_usaha}
                    </h2>
                    <p className="font-body text-body-lg text-on-surface-subtle text-pretty">
                      {featured.deskripsi}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant">
                    <div className="flex items-center gap-2 text-on-surface-muted font-body text-body-sm tabular-nums">
                      <Package
                        className="w-4 h-4 text-secondary"
                        aria-hidden="true"
                      />
                      <span>
                        {featured.katalog.length} Produk Katalog Tersedia
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded px-5 py-2.5 bg-primary text-on-primary font-body text-label-lg whitespace-nowrap">
                      <span>Lihat Katalog &amp; Detail</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                  UMKM Warga Lainnya
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Usaha rumahan dan olahan lokal yang tumbuh bersama masyarakat Trosari 1.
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
                    {item.foto_utama_url ? (
                      <SmartImage
                        src={item.foto_utama_url}
                        alt={item.nama_usaha}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-52 object-cover"
                      />
                    ) : null}
                    <div className="p-6 flex-1 flex flex-col gap-2">
                      <span
                        className={`inline-flex self-start items-center px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${getBadgeClass(item.kategori)}`}
                      >
                        {item.kategori}
                      </span>
                      <h3 className="font-body text-title-lg text-on-surface">
                        {item.nama_usaha}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-subtle line-clamp-3">
                        {item.deskripsi}
                      </p>
                    </div>
                    <div className="w-full px-6 py-4 border-t border-outline-variant flex items-center justify-between text-primary">
                      <span className="font-body text-label-lg whitespace-nowrap">
                        Lihat Katalog &amp; WA
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
        titleId="umkm-modal-title"
        title={selected?.nama_usaha ?? ""}
        badge={selected?.kategori}
        badgeClassName={selected ? getBadgeClass(selected.kategori) : undefined}
        maxWidthClass="max-w-3xl"
        closeLabel="Tutup detail UMKM"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex items-center justify-center rounded px-4 py-2.5 min-h-[44px] bg-surface-card text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-150 ease-out font-body text-label-lg"
            >
              Tutup
            </button>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded px-5 py-2.5 min-h-[44px] bg-tertiary text-on-tertiary hover:bg-on-tertiary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Hubungi via WhatsApp</span>
              </a>
            ) : null}
          </>
        }
      >
        {selected ? (
          <>
            {selected.pemilik ? (
              <p className="font-body text-body-sm text-on-surface-muted">
                Pengelola: {selected.pemilik}
              </p>
            ) : null}
            <p className="font-body text-body-md text-on-surface-subtle leading-relaxed">
              {selected.deskripsi}
            </p>
            <div className="flex flex-col gap-3">
              <h3 className="font-body text-title-md text-on-surface">
                Daftar Katalog Produk
              </h3>
              {selected.katalog.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-muted">
                  Belum ada item katalog untuk usaha ini.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selected.katalog.map((product, index) => (
                    <div
                      key={`${product.nama}-${index}`}
                      className="flex items-center gap-3 p-3 rounded-md bg-surface border border-outline-variant"
                    >
                      {product.foto_url ? (
                        <SmartImage
                          src={product.foto_url}
                          alt={product.nama}
                          className="w-16 h-16 rounded object-cover shrink-0 border border-outline-variant"
                        />
                      ) : null}
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-body text-body-md font-bold text-on-surface">
                          {product.nama}
                        </span>
                        <span className="font-body text-body-sm font-bold text-primary tabular-nums">
                          {product.harga}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </ModalDialog>
    </div>
  );
}
