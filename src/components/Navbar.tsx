"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (drawerOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface-card border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href={isAdminRoute ? "/admin" : "/"}
            className="flex items-center gap-3 shrink-0 rounded"
          >
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Home className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-body text-title-md text-primary leading-tight whitespace-nowrap">
                Padukuhan Trosari 1
              </span>
              <span className="font-body text-label-md text-on-surface-muted whitespace-nowrap">
                {isAdminRoute
                  ? "Panel Pengelola Konten"
                  : "Profil Wilayah & Potensi Warga"}
              </span>
            </div>
          </Link>

          {!isAdminRoute ? (
            <>
              <nav
                aria-label="Navigasi utama"
                className="hidden md:flex items-center gap-1"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "px-3.5 py-2.5 rounded bg-primary-container text-primary font-body text-label-lg whitespace-nowrap"
                          : "px-3.5 py-2.5 rounded text-on-surface-subtle hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap"
                      }
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                aria-expanded={drawerOpen}
                aria-controls="mobile-drawer"
                className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-subtle text-on-surface border border-outline-variant hover:bg-primary-container hover:text-primary active:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 ease-out"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </header>

      {!isAdminRoute ? (
        <dialog
          id="mobile-drawer"
          ref={dialogRef}
          onCancel={(e) => {
            e.preventDefault();
            setDrawerOpen(false);
          }}
          onClick={(e) => {
            if (e.target === dialogRef.current) {
              setDrawerOpen(false);
            }
          }}
          aria-labelledby="mobile-drawer-title"
          className="bg-surface-card text-on-surface-card border-l border-outline-variant p-0 m-0 ml-auto h-full max-h-none max-w-xs w-full backdrop:bg-on-surface/50"
        >
          <div className="flex items-center justify-between p-5 border-b border-outline-variant">
            <h2
              id="mobile-drawer-title"
              className="font-body text-title-lg text-primary"
            >
              Padukuhan Trosari 1
            </h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup menu"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 ease-out"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Navigasi mobile" className="p-4 flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "px-4 py-3 rounded text-body-md font-bold text-primary bg-primary-container whitespace-nowrap"
                      : "px-4 py-3 rounded text-body-md text-on-surface hover:bg-surface-subtle transition-colors duration-150 ease-out whitespace-nowrap"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </dialog>
      ) : null}
    </>
  );
}
