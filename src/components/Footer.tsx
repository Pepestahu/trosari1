import Link from "next/link";
import { NAV_ITEMS } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="bg-primary text-on-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-md">Padukuhan Trosari 1</span>
          <p className="font-body text-body-sm text-primary-container max-w-prose">
            Portal resmi informasi wisata, UMKM lokal, lokasi penting, dan berita warga.
          </p>
        </div>
        <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-4 text-body-sm">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:underline whitespace-nowrap py-1"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
