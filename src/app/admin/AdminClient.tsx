"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ModalDialog } from "@/components/ModalDialog";
import { MediaUploadField } from "@/components/MediaUploadField";
import { SmartImage } from "@/components/SmartImage";
import type {
  ArtikelRow,
  BerandaRow,
  LokasiPentingRow,
  UmkmKatalogItem,
  UmkmRow,
  WisataRow,
} from "@/types/database";

type TabKey = "beranda" | "wisata" | "umkm" | "lokasi_penting" | "artikel";

interface AdminClientProps {
  userEmail: string;
  initialBeranda: BerandaRow;
  initialWisata: WisataRow[];
  initialUmkm: UmkmRow[];
  initialLokasi: LokasiPentingRow[];
  initialArtikel: ArtikelRow[];
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md disabled:opacity-50 disabled:cursor-not-allowed";

const TEXTAREA_CLASS =
  "w-full px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md disabled:opacity-50 disabled:cursor-not-allowed";

const EMPTY_WISATA: Omit<WisataRow, "id" | "created_at"> = {
  nama: "",
  kategori: "Wisata Air",
  jam_buka: "06.00 – 18.00 WIB",
  deskripsi: "",
  fasilitas: "",
  foto_url: "",
  maps_url: "",
};

const EMPTY_UMKM: Omit<UmkmRow, "id" | "created_at"> = {
  nama_usaha: "",
  pemilik: "",
  kategori: "Kerajinan Anyaman",
  deskripsi: "",
  no_wa: "",
  foto_utama_url: "",
  unggulan: false,
  katalog: [],
};

const EMPTY_LOKASI: Omit<LokasiPentingRow, "id" | "created_at"> = {
  nama_tempat: "",
  kategori: "Pelayanan Warga",
  alamat: "",
  deskripsi: "",
  maps_url: "",
  foto_url: "",
  unggulan: false,
};

const EMPTY_ARTIKEL: Omit<ArtikelRow, "id" | "created_at"> = {
  judul: "",
  slug: "",
  kategori: "Kegiatan Warga",
  ringkasan: "",
  konten: "",
  thumbnail_url: "",
};

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function AdminClient({
  userEmail,
  initialBeranda,
  initialWisata,
  initialUmkm,
  initialLokasi,
  initialArtikel,
}: AdminClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("beranda");

  const [berandaForm, setBerandaForm] = useState<BerandaRow>(initialBeranda);
  const [wisataList, setWisataList] = useState<WisataRow[]>(initialWisata);
  const [umkmList, setUmkmList] = useState<UmkmRow[]>(initialUmkm);
  const [lokasiList, setLokasiList] =
    useState<LokasiPentingRow[]>(initialLokasi);
  const [artikelList, setArtikelList] = useState<ArtikelRow[]>(initialArtikel);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const [wisataForm, setWisataForm] = useState(EMPTY_WISATA);
  const [umkmForm, setUmkmForm] = useState(EMPTY_UMKM);
  const [lokasiForm, setLokasiForm] = useState(EMPTY_LOKASI);
  const [artikelForm, setArtikelForm] = useState(EMPTY_ARTIKEL);

  useEffect(() => {
    const IDLE_LIMIT_MS = 30 * 60 * 1000;
    let lastActivity = Date.now();

    const markActive = () => {
      lastActivity = Date.now();
      document.cookie = `trosari_admin_last_active=${lastActivity}; path=/; SameSite=Lax`;
    };

    markActive();

    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    const timer = window.setInterval(async () => {
      if (Date.now() - lastActivity > IDLE_LIMIT_MS) {
        const supabase = createClient();
        await supabase.auth.signOut();
        document.cookie =
          "trosari_admin_last_active=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
        window.location.assign("/login?reason=expired");
      }
    }, 30 * 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      window.clearInterval(timer);
    };
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    document.cookie =
      "trosari_admin_last_active=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    window.location.assign("/login");
  }

  function openCreateModal() {
    setEditingId(null);
    setFeedback(null);
    if (activeTab === "wisata") setWisataForm(EMPTY_WISATA);
    if (activeTab === "umkm") setUmkmForm(EMPTY_UMKM);
    if (activeTab === "lokasi_penting") setLokasiForm(EMPTY_LOKASI);
    if (activeTab === "artikel") setArtikelForm(EMPTY_ARTIKEL);
    setModalOpen(true);
  }

  function openEditWisata(row: WisataRow) {
    setEditingId(row.id);
    setFeedback(null);
    setWisataForm({
      nama: row.nama,
      kategori: row.kategori,
      jam_buka: row.jam_buka,
      deskripsi: row.deskripsi,
      fasilitas: row.fasilitas,
      foto_url: row.foto_url,
      maps_url: row.maps_url,
    });
    setModalOpen(true);
  }

  function openEditUmkm(row: UmkmRow) {
    setEditingId(row.id);
    setFeedback(null);
    setUmkmForm({
      nama_usaha: row.nama_usaha,
      pemilik: row.pemilik,
      kategori: row.kategori,
      deskripsi: row.deskripsi,
      no_wa: row.no_wa,
      foto_utama_url: row.foto_utama_url,
      unggulan: row.unggulan,
      katalog: row.katalog ?? [],
    });
    setModalOpen(true);
  }

  function openEditLokasi(row: LokasiPentingRow) {
    setEditingId(row.id);
    setFeedback(null);
    setLokasiForm({
      nama_tempat: row.nama_tempat,
      kategori: row.kategori,
      alamat: row.alamat,
      deskripsi: row.deskripsi,
      maps_url: row.maps_url,
      foto_url: row.foto_url,
      unggulan: row.unggulan,
    });
    setModalOpen(true);
  }

  function openEditArtikel(row: ArtikelRow) {
    setEditingId(row.id);
    setFeedback(null);
    setArtikelForm({
      judul: row.judul,
      slug: row.slug,
      kategori: row.kategori,
      ringkasan: row.ringkasan,
      konten: row.konten,
      thumbnail_url: row.thumbnail_url,
    });
    setModalOpen(true);
  }

  async function handleSaveBeranda(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("beranda")
      .upsert(
        {
          id: "utama",
          judul_hero: berandaForm.judul_hero,
          deskripsi_hero: berandaForm.deskripsi_hero,
          foto_hero_url: berandaForm.foto_hero_url,
          foto_hero_alt: berandaForm.foto_hero_alt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) {
      setFeedback({ type: "error", message: error.message });
      setSaving(false);
      return;
    }

    setBerandaForm(data as BerandaRow);
    setSaving(false);
    setFeedback({
      type: "success",
      message: "Tampilan Beranda (Hero) berhasil disimpan.",
    });
    router.refresh();
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const supabase = createClient();

    if (activeTab === "wisata") {
      const res = editingId
        ? await supabase
            .from("wisata")
            .update(wisataForm)
            .eq("id", editingId)
            .select()
            .single()
        : await supabase.from("wisata").insert(wisataForm).select().single();

      if (res.error) {
        setFeedback({ type: "error", message: res.error.message });
        setSaving(false);
        return;
      }
      const saved = res.data as WisataRow;
      setWisataList((prev) =>
        editingId
          ? prev.map((item) => (item.id === editingId ? saved : item))
          : [...prev, saved]
      );
    } else if (activeTab === "umkm") {
      const cleanKatalog = umkmForm.katalog.filter(
        (item) => item.nama.trim().length > 0
      );
      const payload = { ...umkmForm, katalog: cleanKatalog };
      const res = editingId
        ? await supabase
            .from("umkm")
            .update(payload)
            .eq("id", editingId)
            .select()
            .single()
        : await supabase.from("umkm").insert(payload).select().single();

      if (res.error) {
        setFeedback({ type: "error", message: res.error.message });
        setSaving(false);
        return;
      }
      const saved = res.data as UmkmRow;
      setUmkmList((prev) =>
        editingId
          ? prev.map((item) => (item.id === editingId ? saved : item))
          : [...prev, saved]
      );
    } else if (activeTab === "lokasi_penting") {
      const res = editingId
        ? await supabase
            .from("lokasi_penting")
            .update(lokasiForm)
            .eq("id", editingId)
            .select()
            .single()
        : await supabase
            .from("lokasi_penting")
            .insert(lokasiForm)
            .select()
            .single();

      if (res.error) {
        setFeedback({ type: "error", message: res.error.message });
        setSaving(false);
        return;
      }
      const saved = res.data as LokasiPentingRow;
      setLokasiList((prev) =>
        editingId
          ? prev.map((item) => (item.id === editingId ? saved : item))
          : [...prev, saved]
      );
    } else {
      const payload = {
        ...artikelForm,
        slug:
          artikelForm.slug.trim() ||
          `${toSlug(artikelForm.judul)}-${Date.now().toString(36)}`,
      };
      const res = editingId
        ? await supabase
            .from("artikel")
            .update(payload)
            .eq("id", editingId)
            .select()
            .single()
        : await supabase.from("artikel").insert(payload).select().single();

      if (res.error) {
        setFeedback({ type: "error", message: res.error.message });
        setSaving(false);
        return;
      }
      const saved = res.data as ArtikelRow;
      setArtikelList((prev) =>
        editingId
          ? prev.map((item) => (item.id === editingId ? saved : item))
          : [saved, ...prev]
      );
    }

    setSaving(false);
    setModalOpen(false);
    router.refresh();
  }

  async function handleDelete(table: TabKey, id: string, label: string) {
    if (!window.confirm(`Hapus "${label}" dari data ${table}?`)) return;
    setFeedback(null);
    const supabase = createClient();
    const { error } = await supabase.from(table).delete().eq("id", id);

    if (error) {
      setFeedback({ type: "error", message: error.message });
      return;
    }

    if (table === "wisata") {
      setWisataList((prev) => prev.filter((item) => item.id !== id));
    } else if (table === "umkm") {
      setUmkmList((prev) => prev.filter((item) => item.id !== id));
    } else if (table === "lokasi_penting") {
      setLokasiList((prev) => prev.filter((item) => item.id !== id));
    } else {
      setArtikelList((prev) => prev.filter((item) => item.id !== id));
    }

    setFeedback({ type: "success", message: `"${label}" berhasil dihapus.` });
    router.refresh();
  }

  function addKatalogRow() {
    setUmkmForm((prev) => ({
      ...prev,
      katalog: [...prev.katalog, { nama: "", harga: "", foto_url: "" }],
    }));
  }

  function updateKatalogRow(index: number, patch: Partial<UmkmKatalogItem>) {
    setUmkmForm((prev) => ({
      ...prev,
      katalog: prev.katalog.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  }

  function removeKatalogRow(index: number) {
    setUmkmForm((prev) => ({
      ...prev,
      katalog: prev.katalog.filter((_, i) => i !== index),
    }));
  }

  const tabs: readonly { key: TabKey; label: string; count?: number }[] = [
    { key: "beranda", label: "Beranda (Hero)" },
    { key: "wisata", label: "Destinasi Wisata", count: wisataList.length },
    { key: "umkm", label: "UMKM Lokal", count: umkmList.length },
    {
      key: "lokasi_penting",
      label: "Lokasi Penting",
      count: lokasiList.length,
    },
    { key: "artikel", label: "Artikel", count: artikelList.length },
  ];

  const modalTitleMap: Record<Exclude<TabKey, "beranda">, string> = {
    wisata: editingId ? "Edit Destinasi Wisata" : "Tambah Destinasi Wisata",
    umkm: editingId ? "Edit UMKM Lokal" : "Tambah UMKM Lokal",
    lokasi_penting: editingId ? "Edit Lokasi Penting" : "Tambah Lokasi Penting",
    artikel: editingId ? "Edit Artikel" : "Tambah Artikel",
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-primary">
            Panel Pengelola Trosari 1
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Masuk sebagai {userEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 min-h-[44px] bg-surface-card text-primary border border-outline-variant hover:bg-primary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Tab Navigasi & Tombol Tambah */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Kategori data admin"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.key);
                  setFeedback(null);
                }}
                className={
                  active
                    ? "px-4 py-2.5 min-h-[44px] rounded-full bg-primary text-on-primary font-body text-label-lg whitespace-nowrap tabular-nums"
                    : "px-4 py-2.5 min-h-[44px] rounded-full bg-surface-card text-on-surface-subtle border border-outline-variant hover:bg-surface-subtle transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap tabular-nums"
                }
              >
                {typeof tab.count === "number"
                  ? `${tab.label} (${tab.count})`
                  : tab.label}
              </button>
            );
          })}
        </div>

        {activeTab !== "beranda" ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded px-5 py-2.5 min-h-[44px] bg-tertiary text-on-tertiary hover:bg-on-tertiary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap self-start md:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Data</span>
          </button>
        ) : null}
      </div>

      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "error"
              ? "p-4 rounded bg-primary-container text-on-primary-container border border-error/30 font-body text-body-md"
              : "p-4 rounded bg-tertiary-container text-on-tertiary-container border border-tertiary/30 font-body text-body-md"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      {/* Daftar Item per Tab */}
      <section aria-label="Daftar data terkelola" className="flex flex-col gap-4">
        {activeTab === "beranda" ? (
          <form
            onSubmit={handleSaveBeranda}
            className="bg-surface-card border border-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-5 max-w-3xl"
          >
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-primary">
                Pengaturan Hero Halaman Beranda
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Atur judul utama, deskripsi singkat, dan foto pemandangan Padukuhan Trosari 1 yang tampil di bagian paling atas Beranda.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="b-judul" className="font-body text-label-lg">
                Judul Utama Hero
              </label>
              <input
                id="b-judul"
                required
                value={berandaForm.judul_hero}
                onChange={(e) =>
                  setBerandaForm({ ...berandaForm, judul_hero: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="b-desk" className="font-body text-label-lg">
                Deskripsi Hero
              </label>
              <textarea
                id="b-desk"
                rows={3}
                required
                value={berandaForm.deskripsi_hero}
                onChange={(e) =>
                  setBerandaForm({
                    ...berandaForm,
                    deskripsi_hero: e.target.value,
                  })
                }
                className={TEXTAREA_CLASS}
              />
            </div>

            <MediaUploadField
              id="b-foto"
              label="Foto Utama Beranda (otomatis dikonversi ke WebP)"
              folder="beranda"
              value={berandaForm.foto_hero_url}
              onChange={(url) =>
                setBerandaForm({ ...berandaForm, foto_hero_url: url })
              }
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="b-alt" className="font-body text-label-lg">
                Keterangan / Detail Gambar (Alt Text)
              </label>
              <input
                id="b-alt"
                required
                value={berandaForm.foto_hero_alt}
                onChange={(e) =>
                  setBerandaForm({
                    ...berandaForm,
                    foto_hero_alt: e.target.value,
                  })
                }
                placeholder="Pemandangan pagi hari di Padukuhan Trosari 1 dengan hamparan hijau dan rumah warga"
                className={INPUT_CLASS}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center rounded px-6 py-2.5 min-h-[44px] bg-primary text-on-primary hover:bg-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 ease-out font-body text-label-lg"
              >
                {saving ? "Menyimpan..." : "Simpan Pengaturan Beranda"}
              </button>
            </div>
          </form>
        ) : null}

        {activeTab === "wisata" ? (
          wisataList.length === 0 ? (
            <p className="bg-surface-card border border-outline-variant rounded-md p-8 text-center font-body text-body-md text-on-surface-muted">
              Belum ada data destinasi wisata.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wisataList.map((row) => (
                <div
                  key={row.id}
                  className="bg-surface-card border border-outline-variant rounded-md p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {row.foto_url ? (
                      <SmartImage
                        src={row.foto_url}
                        alt={row.nama}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-body text-label-md">
                        {row.kategori}
                      </span>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.nama}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        {row.jam_buka}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditWisata(row)}
                      aria-label={`Edit ${row.nama}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete("wisata", row.id, row.nama)}
                      aria-label={`Hapus ${row.nama}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container hover:bg-error hover:text-on-error transition-colors duration-150 ease-out"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}

        {activeTab === "umkm" ? (
          umkmList.length === 0 ? (
            <p className="bg-surface-card border border-outline-variant rounded-md p-8 text-center font-body text-body-md text-on-surface-muted">
              Belum ada data UMKM lokal.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {umkmList.map((row) => (
                <div
                  key={row.id}
                  className="bg-surface-card border border-outline-variant rounded-md p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {row.foto_utama_url ? (
                      <SmartImage
                        src={row.foto_utama_url}
                        alt={row.nama_usaha}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-body text-label-md">
                          {row.kategori}
                        </span>
                        {row.unggulan ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm">
                            Unggulan
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.nama_usaha}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {row.katalog.length} item katalog
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditUmkm(row)}
                      aria-label={`Edit ${row.nama_usaha}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete("umkm", row.id, row.nama_usaha)
                      }
                      aria-label={`Hapus ${row.nama_usaha}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container hover:bg-error hover:text-on-error transition-colors duration-150 ease-out"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}

        {activeTab === "lokasi_penting" ? (
          lokasiList.length === 0 ? (
            <p className="bg-surface-card border border-outline-variant rounded-md p-8 text-center font-body text-body-md text-on-surface-muted">
              Belum ada data lokasi penting.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lokasiList.map((row) => (
                <div
                  key={row.id}
                  className="bg-surface-card border border-outline-variant rounded-md p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {row.foto_url ? (
                      <SmartImage
                        src={row.foto_url}
                        alt={row.nama_tempat}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-body text-label-md">
                          {row.kategori}
                        </span>
                        {row.unggulan ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm">
                            Unggulan
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.nama_tempat}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        {row.alamat}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditLokasi(row)}
                      aria-label={`Edit ${row.nama_tempat}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete("lokasi_penting", row.id, row.nama_tempat)
                      }
                      aria-label={`Hapus ${row.nama_tempat}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container hover:bg-error hover:text-on-error transition-colors duration-150 ease-out"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}

        {activeTab === "artikel" ? (
          artikelList.length === 0 ? (
            <p className="bg-surface-card border border-outline-variant rounded-md p-8 text-center font-body text-body-md text-on-surface-muted">
              Belum ada data artikel.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {artikelList.map((row) => (
                <div
                  key={row.id}
                  className="bg-surface-card border border-outline-variant rounded-md p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {row.thumbnail_url ? (
                      <SmartImage
                        src={row.thumbnail_url}
                        alt={row.judul}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-body text-label-md">
                        {row.kategori}
                      </span>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.judul}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        /{row.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditArtikel(row)}
                      aria-label={`Edit ${row.judul}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete("artikel", row.id, row.judul)
                      }
                      aria-label={`Hapus ${row.judul}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container hover:bg-error hover:text-on-error transition-colors duration-150 ease-out"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}
      </section>

      {/* Modal Form Tambah / Edit */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        titleId="admin-form-title"
        title={activeTab !== "beranda" ? modalTitleMap[activeTab] : ""}
        maxWidthClass="max-w-3xl"
        closeLabel="Tutup formulir"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="inline-flex items-center justify-center rounded px-4 py-2.5 min-h-[44px] bg-surface-card text-on-surface border border-outline-variant hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed font-body text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              form="admin-crud-form"
              disabled={saving}
              className="inline-flex items-center justify-center rounded px-5 py-2.5 min-h-[44px] bg-primary text-on-primary hover:bg-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed font-body text-label-lg"
            >
              {saving ? "Menyimpan..." : "Simpan Data"}
            </button>
          </>
        }
      >
        <form
          id="admin-crud-form"
          onSubmit={handleSave}
          className="flex flex-col gap-4"
        >
          {activeTab === "wisata" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-nama" className="font-body text-label-lg">
                    Nama Destinasi
                  </label>
                  <input
                    id="w-nama"
                    required
                    value={wisataForm.nama}
                    onChange={(e) =>
                      setWisataForm({ ...wisataForm, nama: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-kat" className="font-body text-label-lg">
                    Kategori
                  </label>
                  <input
                    id="w-kat"
                    required
                    value={wisataForm.kategori}
                    onChange={(e) =>
                      setWisataForm({ ...wisataForm, kategori: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-jam" className="font-body text-label-lg">
                    Jam Buka
                  </label>
                  <input
                    id="w-jam"
                    value={wisataForm.jam_buka}
                    onChange={(e) =>
                      setWisataForm({
                        ...wisataForm,
                        jam_buka: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-fas" className="font-body text-label-lg">
                    Fasilitas
                  </label>
                  <input
                    id="w-fas"
                    value={wisataForm.fasilitas}
                    onChange={(e) =>
                      setWisataForm({
                        ...wisataForm,
                        fasilitas: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="w-desk" className="font-body text-label-lg">
                  Deskripsi Lengkap
                </label>
                <textarea
                  id="w-desk"
                  rows={4}
                  required
                  value={wisataForm.deskripsi}
                  onChange={(e) =>
                    setWisataForm({ ...wisataForm, deskripsi: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="w-maps" className="font-body text-label-lg">
                  Tautan Google Maps
                </label>
                <input
                  id="w-maps"
                  type="url"
                  value={wisataForm.maps_url}
                  onChange={(e) =>
                    setWisataForm({ ...wisataForm, maps_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <MediaUploadField
                id="w-foto"
                label="Foto Destinasi"
                folder="wisata"
                value={wisataForm.foto_url}
                onChange={(url) =>
                  setWisataForm({ ...wisataForm, foto_url: url })
                }
              />
            </>
          ) : null}

          {activeTab === "umkm" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="u-nama" className="font-body text-label-lg">
                    Nama Usaha
                  </label>
                  <input
                    id="u-nama"
                    required
                    value={umkmForm.nama_usaha}
                    onChange={(e) =>
                      setUmkmForm({ ...umkmForm, nama_usaha: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="u-pemilik" className="font-body text-label-lg">
                    Pemilik / Pengelola
                  </label>
                  <input
                    id="u-pemilik"
                    value={umkmForm.pemilik}
                    onChange={(e) =>
                      setUmkmForm({ ...umkmForm, pemilik: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="u-kat" className="font-body text-label-lg">
                    Kategori
                  </label>
                  <input
                    id="u-kat"
                    required
                    value={umkmForm.kategori}
                    onChange={(e) =>
                      setUmkmForm({ ...umkmForm, kategori: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="u-wa" className="font-body text-label-lg">
                    Nomor WhatsApp (628...)
                  </label>
                  <input
                    id="u-wa"
                    type="text"
                    value={umkmForm.no_wa}
                    onChange={(e) =>
                      setUmkmForm({ ...umkmForm, no_wa: e.target.value })
                    }
                    placeholder="6281234567890"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2.5 font-body text-body-md text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={umkmForm.unggulan}
                  onChange={(e) =>
                    setUmkmForm({ ...umkmForm, unggulan: e.target.checked })
                  }
                  className="w-4 h-4 accent-primary"
                />
                <span>Tampilkan sebagai UMKM Sorotan Utama</span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="u-desk" className="font-body text-label-lg">
                  Deskripsi Lengkap
                </label>
                <textarea
                  id="u-desk"
                  rows={3}
                  required
                  value={umkmForm.deskripsi}
                  onChange={(e) =>
                    setUmkmForm({ ...umkmForm, deskripsi: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <MediaUploadField
                id="u-foto"
                label="Foto Utama UMKM"
                folder="umkm"
                value={umkmForm.foto_utama_url}
                onChange={(url) =>
                  setUmkmForm({ ...umkmForm, foto_utama_url: url })
                }
              />

              {/* Form Dinamis Katalog Produk JSONB */}
              <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-title-md text-on-surface">
                    Item Katalog Produk (JSONB)
                  </span>
                  <button
                    type="button"
                    onClick={addKatalogRow}
                    className="inline-flex items-center gap-1.5 rounded px-3 py-2 min-h-[44px] bg-secondary-container text-on-secondary-container hover:bg-secondary/20 transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Tambah Item Katalog</span>
                  </button>
                </div>

                {umkmForm.katalog.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Belum ada item katalog. Klik tombol di atas untuk menambah produk.
                  </p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {umkmForm.katalog.map((item, idx) => (
                      <div
                        key={`katalog-row-${idx}`}
                        className="p-4 rounded-md bg-surface border border-outline-variant flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-body text-label-md text-on-surface-muted tabular-nums">
                            Produk #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeKatalogRow(idx)}
                            className="inline-flex items-center gap-1 text-error font-body text-label-md hover:underline"
                          >
                            <Trash2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Hapus Baris</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Nama produk"
                            value={item.nama}
                            onChange={(e) =>
                              updateKatalogRow(idx, { nama: e.target.value })
                            }
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            required
                            placeholder="Harga (misal: Rp 85.000)"
                            value={item.harga}
                            onChange={(e) =>
                              updateKatalogRow(idx, { harga: e.target.value })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <MediaUploadField
                          id={`u-katalog-foto-${idx}`}
                          label="Foto Produk"
                          folder="umkm-katalog"
                          value={item.foto_url}
                          onChange={(url) =>
                            updateKatalogRow(idx, { foto_url: url })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}

          {activeTab === "lokasi_penting" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="l-nama" className="font-body text-label-lg">
                    Nama Tempat
                  </label>
                  <input
                    id="l-nama"
                    required
                    value={lokasiForm.nama_tempat}
                    onChange={(e) =>
                      setLokasiForm({
                        ...lokasiForm,
                        nama_tempat: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="l-kat" className="font-body text-label-lg">
                    Kategori
                  </label>
                  <input
                    id="l-kat"
                    required
                    value={lokasiForm.kategori}
                    onChange={(e) =>
                      setLokasiForm({
                        ...lokasiForm,
                        kategori: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="l-alamat" className="font-body text-label-lg">
                  Patokan &amp; Alamat
                </label>
                <input
                  id="l-alamat"
                  required
                  value={lokasiForm.alamat}
                  onChange={(e) =>
                    setLokasiForm({ ...lokasiForm, alamat: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <label className="inline-flex items-center gap-2.5 font-body text-body-md text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={lokasiForm.unggulan}
                  onChange={(e) =>
                    setLokasiForm({
                      ...lokasiForm,
                      unggulan: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-primary"
                />
                <span>Tampilkan sebagai Sorotan Utama (misal: Sultan Ground)</span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="l-desk" className="font-body text-label-lg">
                  Deskripsi Lengkap
                </label>
                <textarea
                  id="l-desk"
                  rows={3}
                  required
                  value={lokasiForm.deskripsi}
                  onChange={(e) =>
                    setLokasiForm({ ...lokasiForm, deskripsi: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="l-maps" className="font-body text-label-lg">
                  Tautan Google Maps
                </label>
                <input
                  id="l-maps"
                  type="url"
                  value={lokasiForm.maps_url}
                  onChange={(e) =>
                    setLokasiForm({ ...lokasiForm, maps_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <MediaUploadField
                id="l-foto"
                label="Foto Lokasi"
                folder="lokasi"
                value={lokasiForm.foto_url}
                onChange={(url) =>
                  setLokasiForm({ ...lokasiForm, foto_url: url })
                }
              />
            </>
          ) : null}

          {activeTab === "artikel" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="a-judul" className="font-body text-label-lg">
                  Judul Artikel
                </label>
                <input
                  id="a-judul"
                  required
                  value={artikelForm.judul}
                  onChange={(e) =>
                    setArtikelForm({ ...artikelForm, judul: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-kat" className="font-body text-label-lg">
                    Kategori
                  </label>
                  <select
                    id="a-kat"
                    value={artikelForm.kategori}
                    onChange={(e) =>
                      setArtikelForm({
                        ...artikelForm,
                        kategori: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Kegiatan Warga">Kegiatan Warga</option>
                    <option value="UMKM & Ekonomi">UMKM &amp; Ekonomi</option>
                    <option value="Wisata & Budaya">Wisata &amp; Budaya</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-slug" className="font-body text-label-lg">
                    Slug URL (otomatis jika kosong)
                  </label>
                  <input
                    id="a-slug"
                    type="text"
                    value={artikelForm.slug}
                    onChange={(e) =>
                      setArtikelForm({
                        ...artikelForm,
                        slug: e.target.value,
                      })
                    }
                    placeholder="kerja-bakti-beringin-besar"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="a-ringkas" className="font-body text-label-lg">
                  Ringkasan
                </label>
                <textarea
                  id="a-ringkas"
                  rows={2}
                  required
                  value={artikelForm.ringkasan}
                  onChange={(e) =>
                    setArtikelForm({
                      ...artikelForm,
                      ringkasan: e.target.value,
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="a-isi" className="font-body text-label-lg">
                  Konten Artikel (pisahkan paragraf dengan baris kosong)
                </label>
                <textarea
                  id="a-isi"
                  rows={6}
                  required
                  value={artikelForm.konten}
                  onChange={(e) =>
                    setArtikelForm({ ...artikelForm, konten: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <MediaUploadField
                id="a-foto"
                label="Thumbnail Artikel"
                folder="artikel"
                value={artikelForm.thumbnail_url}
                onChange={(url) =>
                  setArtikelForm({ ...artikelForm, thumbnail_url: url })
                }
              />
            </>
          ) : null}

          {feedback?.type === "error" ? (
            <p
              role="alert"
              className="p-3 rounded bg-primary-container text-on-primary-container border border-error/30 font-body text-body-sm"
            >
              {feedback.message}
            </p>
          ) : null}
        </form>
      </ModalDialog>
    </div>
  );
}
