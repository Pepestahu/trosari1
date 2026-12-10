"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ModalDialog } from "@/components/ModalDialog";
import { MediaUploadField } from "@/components/MediaUploadField";
import type {
  ArtikelRow,
  LokasiPentingRow,
  UmkmKatalogItem,
  UmkmRow,
  WisataRow,
} from "@/types/database";

type TabKey = "wisata" | "umkm" | "lokasi_penting" | "artikel";

interface AdminClientProps {
  userEmail: string;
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
  jam_kunjungan: "06.00 – 18.00 WIB",
  ringkasan: "",
  deskripsi: "",
  fasilitas: "",
  foto_url: "",
  maps_url: "",
};

const EMPTY_UMKM: Omit<UmkmRow, "id" | "created_at"> = {
  nama: "",
  kategori: "Kerajinan Anyaman",
  ringkasan: "",
  deskripsi: "",
  foto_url: "",
  whatsapp_url: "",
  is_unggulan: false,
  katalog: [],
};

const EMPTY_LOKASI: Omit<LokasiPentingRow, "id" | "created_at"> = {
  nama: "",
  kategori: "Pelayanan Warga",
  ringkasan: "",
  deskripsi: "",
  alamat: "",
  foto_url: "",
  maps_url: "",
  is_unggulan: false,
};

const EMPTY_ARTIKEL: Omit<ArtikelRow, "id" | "created_at"> = {
  judul: "",
  kategori: "Kegiatan Warga",
  tanggal: new Date().toISOString().slice(0, 10),
  ringkasan: "",
  isi: "",
  foto_url: "",
};

export function AdminClient({
  userEmail,
  initialWisata,
  initialUmkm,
  initialLokasi,
  initialArtikel,
}: AdminClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("wisata");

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

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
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
      jam_kunjungan: row.jam_kunjungan,
      ringkasan: row.ringkasan,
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
      nama: row.nama,
      kategori: row.kategori,
      ringkasan: row.ringkasan,
      deskripsi: row.deskripsi,
      foto_url: row.foto_url,
      whatsapp_url: row.whatsapp_url,
      is_unggulan: row.is_unggulan,
      katalog: row.katalog ?? [],
    });
    setModalOpen(true);
  }

  function openEditLokasi(row: LokasiPentingRow) {
    setEditingId(row.id);
    setFeedback(null);
    setLokasiForm({
      nama: row.nama,
      kategori: row.kategori,
      ringkasan: row.ringkasan,
      deskripsi: row.deskripsi,
      alamat: row.alamat,
      foto_url: row.foto_url,
      maps_url: row.maps_url,
      is_unggulan: row.is_unggulan,
    });
    setModalOpen(true);
  }

  function openEditArtikel(row: ArtikelRow) {
    setEditingId(row.id);
    setFeedback(null);
    setArtikelForm({
      judul: row.judul,
      kategori: row.kategori,
      tanggal: row.tanggal,
      ringkasan: row.ringkasan,
      isi: row.isi,
      foto_url: row.foto_url,
    });
    setModalOpen(true);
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
      const res = editingId
        ? await supabase
            .from("artikel")
            .update(artikelForm)
            .eq("id", editingId)
            .select()
            .single()
        : await supabase.from("artikel").insert(artikelForm).select().single();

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

  function updateKatalogRow(
    index: number,
    patch: Partial<UmkmKatalogItem>
  ) {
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

  const tabs: readonly { key: TabKey; label: string; count: number }[] = [
    { key: "wisata", label: "Destinasi Wisata", count: wisataList.length },
    { key: "umkm", label: "UMKM Lokal", count: umkmList.length },
    {
      key: "lokasi_penting",
      label: "Lokasi Penting",
      count: lokasiList.length,
    },
    { key: "artikel", label: "Artikel", count: artikelList.length },
  ];

  const modalTitleMap: Record<TabKey, string> = {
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
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded px-5 py-2.5 min-h-[44px] bg-tertiary text-on-tertiary hover:bg-on-tertiary-container transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Data</span>
        </button>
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
                      <img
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
                        {row.jam_kunjungan}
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
                    {row.foto_url ? (
                      <img
                        src={row.foto_url}
                        alt={row.nama}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-body text-label-md">
                          {row.kategori}
                        </span>
                        {row.is_unggulan ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm">
                            Unggulan
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.nama}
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
                      aria-label={`Edit ${row.nama}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete("umkm", row.id, row.nama)}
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
                      <img
                        src={row.foto_url}
                        alt={row.nama}
                        className="w-20 h-20 rounded object-cover shrink-0 border border-outline-variant"
                      />
                    ) : null}
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-body text-label-md">
                          {row.kategori}
                        </span>
                        {row.is_unggulan ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm">
                            Unggulan
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-body text-title-md text-on-surface">
                        {row.nama}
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
                      aria-label={`Edit ${row.nama}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary transition-colors duration-150 ease-out"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete("lokasi_penting", row.id, row.nama)
                      }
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
                    {row.foto_url ? (
                      <img
                        src={row.foto_url}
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
                      <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {row.tanggal}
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
        title={modalTitleMap[activeTab]}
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
                    Jam Kunjungan
                  </label>
                  <input
                    id="w-jam"
                    value={wisataForm.jam_kunjungan}
                    onChange={(e) =>
                      setWisataForm({
                        ...wisataForm,
                        jam_kunjungan: e.target.value,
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
                <label htmlFor="w-ringkas" className="font-body text-label-lg">
                  Ringkasan Singkat
                </label>
                <textarea
                  id="w-ringkas"
                  rows={2}
                  required
                  value={wisataForm.ringkasan}
                  onChange={(e) =>
                    setWisataForm({ ...wisataForm, ringkasan: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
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
                    Nama UMKM
                  </label>
                  <input
                    id="u-nama"
                    required
                    value={umkmForm.nama}
                    onChange={(e) =>
                      setUmkmForm({ ...umkmForm, nama: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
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
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="u-wa" className="font-body text-label-lg">
                  Tautan WhatsApp
                </label>
                <input
                  id="u-wa"
                  type="url"
                  value={umkmForm.whatsapp_url}
                  onChange={(e) =>
                    setUmkmForm({ ...umkmForm, whatsapp_url: e.target.value })
                  }
                  placeholder="https://wa.me/62812..."
                  className={INPUT_CLASS}
                />
              </div>
              <label className="inline-flex items-center gap-2.5 font-body text-body-md text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={umkmForm.is_unggulan}
                  onChange={(e) =>
                    setUmkmForm({ ...umkmForm, is_unggulan: e.target.checked })
                  }
                  className="w-4 h-4 accent-primary"
                />
                <span>Tampilkan sebagai UMKM Sorotan Utama</span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="u-ringkas" className="font-body text-label-lg">
                  Ringkasan
                </label>
                <textarea
                  id="u-ringkas"
                  rows={2}
                  required
                  value={umkmForm.ringkasan}
                  onChange={(e) =>
                    setUmkmForm({ ...umkmForm, ringkasan: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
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
                value={umkmForm.foto_url}
                onChange={(url) =>
                  setUmkmForm({ ...umkmForm, foto_url: url })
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
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
                    Nama Lokasi
                  </label>
                  <input
                    id="l-nama"
                    required
                    value={lokasiForm.nama}
                    onChange={(e) =>
                      setLokasiForm({ ...lokasiForm, nama: e.target.value })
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
                      setLokasiForm({ ...lokasiForm, kategori: e.target.value })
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
                  checked={lokasiForm.is_unggulan}
                  onChange={(e) =>
                    setLokasiForm({
                      ...lokasiForm,
                      is_unggulan: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-primary"
                />
                <span>Tampilkan sebagai Sorotan Utama (misal: Sultan Ground)</span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="l-ringkas" className="font-body text-label-lg">
                  Ringkasan
                </label>
                <textarea
                  id="l-ringkas"
                  rows={2}
                  required
                  value={lokasiForm.ringkasan}
                  onChange={(e) =>
                    setLokasiForm({ ...lokasiForm, ringkasan: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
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
                  <label htmlFor="a-tgl" className="font-body text-label-lg">
                    Tanggal Terbit
                  </label>
                  <input
                    id="a-tgl"
                    type="date"
                    required
                    value={artikelForm.tanggal}
                    onChange={(e) =>
                      setArtikelForm({
                        ...artikelForm,
                        tanggal: e.target.value,
                      })
                    }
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
                  Isi Artikel (pisahkan paragraf dengan baris kosong)
                </label>
                <textarea
                  id="a-isi"
                  rows={6}
                  required
                  value={artikelForm.isi}
                  onChange={(e) =>
                    setArtikelForm({ ...artikelForm, isi: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <MediaUploadField
                id="a-foto"
                label="Foto Artikel"
                folder="artikel"
                value={artikelForm.foto_url}
                onChange={(url) =>
                  setArtikelForm({ ...artikelForm, foto_url: url })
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
