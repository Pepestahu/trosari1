"use client";

import { useState } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { SmartImage } from "@/components/SmartImage";
import type { ArtikelRow } from "@/types/database";

interface ArtikelClientProps {
  items: ArtikelRow[];
  error: string | null;
}

const CATEGORIES = [
  "semua",
  "Kegiatan Warga",
  "UMKM & Ekonomi",
  "Wisata & Budaya",
] as const;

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

function formatDate(isoDate?: string, short = false): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const day = parsed.getUTCDate();
  const monthIdx = parsed.getUTCMonth();
  const year = parsed.getUTCFullYear();
  return `${day} ${short ? BULAN_PENDEK[monthIdx] : BULAN_PANJANG[monthIdx]} ${year}`;
}

function getCategoryClass(category: string): string {
  if (category === "UMKM & Ekonomi") {
    return "bg-secondary-container text-on-secondary-container";
  }
  if (category === "Wisata & Budaya") {
    return "bg-tertiary-container text-on-tertiary-container";
  }
  return "bg-primary-container text-on-primary-container";
}

export function ArtikelClient({ items, error }: ArtikelClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>("semua");
  const [selected, setSelected] = useState<ArtikelRow | null>(null);

  const visibleArticles =
    activeCategory === "semua"
      ? items
      : items.filter((article) => article.kategori === activeCategory);

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-10">
      <div className="flex flex-col gap-6 border-b border-outline-variant pb-8">
        <div className="flex flex-col gap-3">
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-primary">
            Artikel Padukuhan Trosari 1
          </h1>
          <p className="font-body text-body-lg text-on-surface-subtle max-w-prose text-pretty">
            Liputan kegiatan warga, perkembangan UMKM lokal, dan catatan pelestarian budaya di Padukuhan Trosari 1. Klik kartu berita untuk membaca artikel lengkap.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter kategori artikel"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(category)}
                className={
                  active
                    ? "px-4 py-2 min-h-[44px] rounded-full bg-primary text-on-primary font-body text-label-lg whitespace-nowrap transition-colors duration-150 ease-out"
                    : "px-4 py-2 min-h-[44px] rounded-full bg-surface-card text-on-surface-subtle border border-outline-variant hover:bg-surface-subtle font-body text-label-lg whitespace-nowrap transition-colors duration-150 ease-out"
                }
              >
                {category === "semua" ? "Semua" : category}
              </button>
            );
          })}
        </div>
      </div>

      {visibleArticles.length === 0 ? (
        <div className="bg-surface-card border border-outline-variant rounded-md p-8 text-center">
          <p className="font-body text-body-md text-on-surface-muted">
            {error
              ? "Data artikel belum dapat dimuat dari basis data. Periksa hak akses tabel artikel pada Supabase."
              : "Belum ada artikel untuk kategori ini."}
          </p>
        </div>
      ) : (
        <section
          aria-label="Daftar artikel berita"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
        >
          {visibleArticles.map((article, idx) => (
            <button
              key={article.id}
              type="button"
              onClick={() => setSelected(article)}
              className="text-left h-full bg-surface-card text-on-surface border border-outline-variant rounded-md overflow-hidden flex flex-col cursor-pointer transition-colors duration-150 ease-out hover:border-primary"
            >
              {article.thumbnail_url ? (
                <SmartImage
                  src={article.thumbnail_url}
                  alt={article.judul}
                  fetchPriority={idx === 0 ? "high" : undefined}
                  loading={idx === 0 ? undefined : "lazy"}
                  decoding="async"
                  className="w-full h-48 object-cover"
                />
              ) : null}
              <div className="p-6 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${getCategoryClass(article.kategori)}`}
                  >
                    {article.kategori}
                  </span>
                  {article.created_at ? (
                    <time
                      dateTime={article.created_at}
                      className="font-body text-body-sm text-on-surface-muted tabular-nums whitespace-nowrap"
                    >
                      {formatDate(article.created_at, true)}
                    </time>
                  ) : null}
                </div>
                <h2 className="font-body text-title-lg text-on-surface">
                  {article.judul}
                </h2>
                <p className="font-body text-body-md text-on-surface-subtle">
                  {article.ringkasan}
                </p>
              </div>
              <div className="w-full px-6 py-4 border-t border-outline-variant flex items-center justify-between text-primary">
                <span className="font-body text-label-lg whitespace-nowrap">
                  Baca Artikel
                </span>
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
            </button>
          ))}
        </section>
      )}

      <ModalDialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        titleId="reader-title"
        title={selected?.judul ?? ""}
        badge={
          selected
            ? selected.created_at
              ? `${selected.kategori} (${formatDate(selected.created_at, false)})`
              : selected.kategori
            : undefined
        }
        badgeClassName={selected ? getCategoryClass(selected.kategori) : undefined}
        maxWidthClass="max-w-3xl"
        closeLabel="Tutup baca artikel"
        footer={
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="inline-flex items-center justify-center gap-2 rounded px-5 py-2.5 min-h-[44px] bg-primary text-on-primary hover:bg-on-primary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Daftar Artikel</span>
          </button>
        }
      >
        {selected ? (
          <>
            {selected.thumbnail_url ? (
              <SmartImage
                src={selected.thumbnail_url}
                alt={selected.judul}
                className="w-full h-64 sm:h-80 object-cover rounded-md border border-outline-variant"
              />
            ) : null}
            <div className="font-body text-body-lg text-on-surface-subtle leading-relaxed flex flex-col gap-4 max-w-prose">
              {selected.konten
                .split(/\n\s*\n/)
                .filter((p) => p.trim().length > 0)
                .map((paragraph, i) => (
                  <p key={`${selected.id}-p-${i}`}>{paragraph}</p>
                ))}
            </div>
          </>
        ) : null}
      </ModalDialog>
    </div>
  );
}
