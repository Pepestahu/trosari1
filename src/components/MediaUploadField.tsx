"use client";

import { useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SmartImage } from "@/components/SmartImage";

interface MediaUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
}

const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 0.82;

function isHeicFile(file: File, ext: string): boolean {
  return (
    ext === "heic" ||
    ext === "heif" ||
    file.type === "image/heic" ||
    file.type === "image/heif"
  );
}

async function blobToWebp(sourceBlob: Blob): Promise<Blob> {
  const objectUrl = URL.createObjectURL(sourceBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca gambar."));
      el.src = objectUrl;
    });

    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (targetWidth > MAX_DIMENSION || targetHeight > MAX_DIMENSION) {
      const scale = Math.min(
        MAX_DIMENSION / targetWidth,
        MAX_DIMENSION / targetHeight
      );
      targetWidth = Math.round(targetWidth * scale);
      targetHeight = Math.round(targetHeight * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas tidak tersedia untuk konversi WebP.");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), "image/webp", WEBP_QUALITY);
    });

    if (!webpBlob) {
      throw new Error("Gagal mengonversi gambar ke format WebP.");
    }

    return webpBlob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function MediaUploadField({
  id,
  label,
  value,
  onChange,
  folder,
}: MediaUploadFieldProps) {
  const [statusText, setStatusText] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const isImageMime = file.type.startsWith("image/");
    const isHeic = isHeicFile(file, ext);

    if (!isImageMime && !isHeic) {
      setUploadError("Pilih file gambar (JPG, PNG, WebP, HEIC, atau lainnya).");
      e.target.value = "";
      return;
    }

    let sourceBlob: Blob = file;

    try {
      setStatusText("Mengonversi ke WebP...");
      if (isHeic) {
        const heic2any = (await import("heic2any")).default;
        const converted = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.9,
        });
        sourceBlob = Array.isArray(converted) ? converted[0] : converted;
      }

      const webpBlob = await blobToWebp(sourceBlob);

      setStatusText("Mengunggah...");

      const supabase = createClient();
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 40);
      const filePath = `${folder}/${Date.now()}-${safeName || "foto"}.webp`;

      const { error } = await supabase.storage
        .from("trosari-media")
        .upload(filePath, webpBlob, {
          upsert: true,
          contentType: "image/webp",
        });

      if (error) {
        setUploadError(`Gagal mengunggah foto: ${error.message}`);
        setStatusText(null);
        return;
      }

      const { data } = supabase.storage
        .from("trosari-media")
        .getPublicUrl(filePath);

      onChange(data.publicUrl);
      setStatusText(null);
      e.target.value = "";
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Gagal memproses gambar ke format WebP."
      );
      setStatusText(null);
      e.target.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-body text-label-lg text-on-surface">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={id}
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... atau unggah foto (otomatis ke WebP)"
          className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <label className="inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 min-h-[44px] bg-surface-subtle text-on-surface border border-outline-variant hover:bg-primary-container hover:text-primary cursor-pointer transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>{statusText ?? "Unggah Foto"}</span>
          <input
            type="file"
            accept="image/*,.heic,.heif"
            onChange={handleFileChange}
            disabled={statusText !== null}
            className="sr-only"
          />
        </label>
      </div>
      {uploadError ? (
        <p className="font-body text-body-sm text-error">{uploadError}</p>
      ) : null}
      {value ? (
        <SmartImage
          src={value}
          alt="Pratinjau foto"
          className="w-full max-w-xs h-32 object-cover rounded border border-outline-variant"
        />
      ) : null}
    </div>
  );
}
