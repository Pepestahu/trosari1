import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Mountain,
  Newspaper,
  Store,
  Trees,
} from "lucide-react";
import {
  formatTanggalIndonesia,
  getArtikelList,
  getLokasiPentingList,
  getUmkmList,
  getWisataList,
} from "@/lib/supabase/queries";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

function getCategoryBadgeClass(category: string): string {
  if (category === "UMKM & Ekonomi") {
    return "bg-secondary-container text-on-secondary-container";
  }
  if (category === "Wisata & Budaya") {
    return "bg-tertiary-container text-on-tertiary-container";
  }
  return "bg-primary-container text-on-primary-container";
}

export default async function BerandaPage() {
  const [artikelRes, wisataRes, umkmRes, lokasiRes] = await Promise.all([
    getArtikelList(3),
    getWisataList(),
    getUmkmList(),
    getLokasiPentingList(),
  ]);

  const wisataCount = wisataRes.data.length;
  const unggulanUmkm =
    umkmRes.data.find((item) => item.unggulan) ?? umkmRes.data[0];
  const lokasiCount = lokasiRes.data.length;

  const potensiItems = [
    {
      title: "Destinasi Wisata",
      meta: wisataCount > 0 ? `${wisataCount} Lokasi Alam` : "Wisata Alam",
      description:
        "Embung asri, gardu pandang perbukitan, dan sendang alami yang terjaga kelestariannya.",
      cta: "Lihat Destinasi",
      href: "/destinasi-wisata",
      icon: Mountain,
      iconBgClass: "bg-tertiary-container text-tertiary",
      metaClass: "text-tertiary tabular-nums",
    },
    {
      title: "UMKM Lokal",
      meta: unggulanUmkm
        ? `Unggulan: ${unggulanUmkm.nama_usaha}`
        : "Unggulan: Cahana Craft",
      description:
        "Kerajinan anyaman bambu dan pandan khas Trosari 1, jamu tradisional, hingga kopi sangrai lokal.",
      cta: "Jelajahi UMKM",
      href: "/umkm-lokal",
      icon: Store,
      iconBgClass: "bg-secondary-container text-on-secondary-container",
      metaClass: "text-on-secondary tabular-nums",
    },
    {
      title: "Lokasi Penting",
      meta:
        lokasiCount > 0
          ? `${lokasiCount} Titik Layanan & Adat`
          : "Sultan Ground & Fasilitas",
      description:
        "Pohon Beringin Besar bersejarah, Balai Padukuhan, Masjid, dan fasilitas layanan masyarakat.",
      cta: "Buka Peta Lokasi",
      href: "/lokasi-penting",
      icon: Trees,
      iconBgClass: "bg-tertiary-container text-tertiary",
      metaClass: "text-tertiary",
    },
    {
      title: "Warta Padukuhan",
      meta: "Agenda & Kabar Warga",
      description:
        "Liputan kegiatan gotong royong, pelatihan perajin anyaman, dan pengumuman resmi warga.",
      cta: "Baca Artikel",
      href: "/artikel",
      icon: Newspaper,
      iconBgClass: "bg-primary-container text-primary",
      metaClass: "text-primary",
    },
  ] as const;

  const articles = artikelRes.data;

  return (
    <>
      {/* Hero Section */}
      <section className="border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5 min-w-0">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-primary">
              Harmoni Alam Pedesaan, Karya Tangan, dan Gotong Royong Warga
            </h1>

            <p className="font-body text-body-lg text-on-surface-subtle text-pretty max-w-prose">
              Padukuhan Trosari 1 menghadirkan keteduhan bentang alam perbukitan, sentra kerajinan anyaman Cahana Craft, serta ruang berkumpul bersejarah di bawah naungan Pohon Beringin Besar.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#potensi-wilayah"
                className="inline-flex items-center justify-center gap-2 rounded px-6 py-3 min-h-[44px] bg-primary text-on-primary transition-colors duration-150 ease-out hover:bg-on-primary-container active:bg-on-primary-container whitespace-nowrap"
              >
                <span className="font-body text-label-lg">Jelajahi Trosari 1</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>

              <Link
                href="/umkm-lokal"
                className="inline-flex items-center justify-center gap-2 rounded px-6 py-3 min-h-[44px] bg-surface-card text-primary border border-outline-variant transition-colors duration-150 ease-out hover:bg-primary-container active:bg-primary-container whitespace-nowrap"
              >
                <span className="font-body text-label-lg">Kenali UMKM Lokal</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <figure className="bg-surface-card p-2 rounded-xl border border-outline-variant">
              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrABgVEeGJOJTmCBEYRTmwestimPRCHXLtX0NvVIWCJNrYqpeRD8mloUbG3Kc8BwkDPsJqc6TRK99zjTKqrmorgiy59FFPVX4vlYaP1LSGyP1CuHBaPyWpY2sXOCHt9dM1O0DIP7JXQSS1TqBNB1F8rq_rzww6SvKsJjDWtTHCnndQDGKhTReOhA48BNKm66AqqKfRdjmx7DBmfFufVPSrrseMFNvJrLnmWQXQ4doTCcFOGO7ZeD"
                alt="Pemandangan pagi hari di Padukuhan Trosari 1 dengan hamparan hijau dan rumah warga"
                fetchPriority="high"
                decoding="async"
                className="w-full h-72 sm:h-96 object-cover rounded-lg"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* Ringkasan Potensi Wilayah */}
      <section
        id="potensi-wilayah"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 min-w-0">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Ringkasan Potensi Wilayah
            </h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-prose text-pretty">
              Empat pilar utama yang membentuk kehidupan sosial, wisata, dan ekonomi kreatif warga Padukuhan Trosari 1.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {potensiItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="h-full bg-surface-card text-on-surface border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 transition-colors duration-150 ease-out hover:border-primary"
              >
                <div className="flex flex-col gap-3">
                  <div
                    className={`w-11 h-11 rounded-md flex items-center justify-center ${item.iconBgClass}`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-body text-title-lg text-on-surface">
                      {item.title}
                    </h3>
                    <p className={`font-body text-body-sm ${item.metaClass}`}>
                      {item.meta}
                    </p>
                  </div>
                  <p className="font-body text-body-md text-on-surface-subtle">
                    {item.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-primary font-body text-label-lg whitespace-nowrap">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Berita & Artikel Terkini */}
      <section className="border-t border-outline-variant bg-surface-subtle/50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 min-w-0">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Berita &amp; Artikel Terkini
              </h2>
              <p className="font-body text-body-md text-on-surface-muted max-w-prose">
                Catatan kegiatan terbaru dan cerita inspiratif dari masyarakat Padukuhan Trosari 1.
              </p>
            </div>
            <Link
              href="/artikel"
              className="inline-flex items-center gap-1.5 text-primary font-body text-label-lg hover:underline shrink-0 whitespace-nowrap py-1"
            >
              <span>Semua Artikel</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {articles.length === 0 ? (
            <div className="bg-surface-card border border-outline-variant rounded-md p-8 text-center">
              <p className="font-body text-body-md text-on-surface-muted">
                {artikelRes.error
                  ? "Data artikel belum dapat dimuat dari basis data. Periksa hak akses tabel artikel pada Supabase."
                  : "Belum ada artikel yang diterbitkan."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="h-full bg-surface-card text-on-surface border border-outline-variant rounded-md overflow-hidden flex flex-col"
                >
                  {article.thumbnail_url ? (
                    <SmartImage
                      src={article.thumbnail_url}
                      alt={article.judul}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-48 object-cover"
                    />
                  ) : null}
                  <div className="p-6 flex-1 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${getCategoryBadgeClass(article.kategori)}`}
                      >
                        {article.kategori}
                      </span>
                      {article.created_at ? (
                        <time
                          dateTime={article.created_at}
                          className="font-body text-body-sm text-on-surface-muted tabular-nums whitespace-nowrap"
                        >
                          {formatTanggalIndonesia(article.created_at, true)}
                        </time>
                      ) : null}
                    </div>
                    <h3 className="font-body text-title-lg text-on-surface">
                      {article.judul}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-subtle">
                      {article.ringkasan}
                    </p>
                  </div>
                  <footer className="px-6 py-4 border-t border-outline-variant">
                    <Link
                      href="/artikel"
                      className="inline-flex items-center gap-1.5 text-primary font-body text-label-lg hover:underline whitespace-nowrap"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
