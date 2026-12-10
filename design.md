---
name: "Padukuhan Trosari 1"
description: "Warm heritage editorial design system for Padukuhan Trosari 1 community profile website, pairing deep maroon, warm ivory, warm gold, and leaf green."
---

## Overview

Sistem desain ini dirancang untuk website profil resmi **Padukuhan Trosari 1** yang modern, hangat, bersih, dan mudah diakses di desktop maupun mobile. Identitas visual memadukan keanggunan budaya Jawa dengan tata letak editorial yang lapang, mengutamakan keterbacaan, foto potensi wilayah yang autentik, serta akses cepat ke informasi wisata, UMKM lokal, lokasi penting, dan berita warga.

Gaya visual mengusung pendekatan **Modern Editorial Heritage**: latar putih gading hangat (`#FAF8F5`) yang nyaman di mata, kartu putih bersih (`#FFFFFF`) dengan garis batas tipis, warna utama merah marun tua (`#64181a`) yang berwibawa, serta aksen emas hangat (`#C88A2E`) dan hijau daun (`#2E5A44`) yang merepresentasikan budaya dan alam desa. Hindari warna ungu/biru neon maupun hitam pekat (`#000000`).

## Colors

Palet warna menggunakan warna utama **Merah Marun Tua** (`#64181a`) sebagai jangkar identitas, diimbangi **Putih Gading Hangat** (`#FAF8F5`) sebagai latar utama halaman dan **Putih Bersih** (`#FFFFFF`) untuk permukaan kartu. **Emas Hangat** (`#C88A2E`) digunakan untuk sorotan khusus seperti lencana unggulan dan aksen dekoratif halus, sementara **Hijau Daun** (`#2E5A44`) menandai elemen alam, lokasi penting, dan tombol aksi WhatsApp/peta. Teks utama memakai cokelat-abu sangat gelap (`#221919`), bukan hitam pekat.

```yaml
colors:
  primary: "#64181a"
  on-primary: "#FFFFFF"
  primary-container: "#FFEDEB"
  on-primary-container: "#410005"
  secondary: "#C88A2E"
  on-secondary: "#2A1800"
  secondary-container: "#FFEEDD"
  on-secondary-container: "#2A1800"
  tertiary: "#2E5A44"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#D8F0E2"
  on-tertiary-container: "#002113"
  surface: "#FAF8F5"
  on-surface: "#221919"
  surface-card: "#FFFFFF"
  on-surface-card: "#221919"
  surface-subtle: "#F2ECE4"
  on-surface-subtle: "#382E2D"
  on-surface-muted: "#504443"
  outline: "#685B5A"
  outline-variant: "#E4DDD4"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

Tipografi memadukan **Alice** (Old Style Garalde Serif) untuk judul utama dan tajuk editorial yang memberi kesan hangat serta berkarakter, dengan **Lato** (Humanist Sans-serif) untuk seluruh teks isi, navigasi, label, dan metadata agar tetap jernih dan nyaman dibaca di layar desktop maupun ponsel. **Spline Sans Mono** digunakan untuk angka tabular atau kode referensi bila diperlukan.

```yaml
typography:
  display-lg:
    fontFamily: "Alice"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alice"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alice"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Alice"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Alice"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Lato"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Lato"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Lato"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Tata letak menggunakan **Fixed-Max-Width Grid** (`max-w-7xl` / ~1200px) di desktop dan **Fluid Single-Column Grid** di mobile, dengan skala spasi berbasis kelipatan 4px dan 8px. Bagian antar-seksi diberi ruang napas yang lega (`48px`–`64px`), sementara jarak di dalam kartu dijaga rapat dan terstruktur (`16px`–`24px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 56px
  page-margin: 24px
```

## Elevation & Depth

Hierarki visual mengandalkan perbedaan permukaan (`surface` `#FAF8F5` vs `surface-card` `#FFFFFF`) yang dipisahkan oleh **garis tipis** (`1px solid #E4DDD4`) serta bayangan ambient yang sangat halus saat hover. Kartu tidak menggunakan bayangan tebal maupun border kiri berwarna mencolok. Modal preview menggunakan overlay hangat semi-transparan gelap (`on-surface/50`) dan panel kartu putih bersih dengan bayangan lembut.

## Shapes

Sudut membulat lembut memberi kesan ramah dan modern: kartu dan modal menggunakan radius sedang-besar (`12px`–`16px`), tombol dan badge menggunakan radius `8px` atau `full` (`9999px`) untuk pill kategori.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Animasi bersifat halus dan cepat: transisi hover pada kartu dan tombol berlangsung `150ms` untuk warna dan elevasi ringan, sedangkan modal preview muncul dengan transisi `220ms` ease-out. Tidak ada animasi berulang yang mengganggu.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Nada bicara:** Hangat, informatif, bersahaja, dan membanggakan potensi lokal dalam Bahasa Indonesia yang baku namun akrab.
- **Kapitalisasi:** Title Case untuk nama padukuhan, judul halaman, dan nama tempat/UMKM; Sentence case untuk ringkasan, deskripsi, dan teks isi.
- **Label tombol:** Gunakan kata kerja yang jelas tujuannya, seperti `Jelajahi Trosari 1`, `Lihat Detail`, `Buka di Google Maps`, `Hubungi via WhatsApp`, dan `Baca Selengkapnya`.
- **Format data:** Harga dalam Rupiah (`Rp 45.000`) menggunakan angka tabular; tanggal dalam format Indonesia (`10 Desember 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
