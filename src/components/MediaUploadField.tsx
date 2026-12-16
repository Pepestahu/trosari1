"use client";

import { useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface MediaUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
}

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function MediaUploadField({
  id,
  label,
  value,
  onChange,
  folder,
}: MediaUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
      setUploadError(
        "Format file tidak didukung browser (misalnya .heic/.heif). Gunakan foto berformat JPG, PNG, atau WebP."
      );
      e.target.value = "";
      return;
    }

    setUploading(true);

    const supabase = createClient();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : "jpg";
    const safeName = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40);
    const filePath = `${folder}/${Date.now()}-${safeName || "foto"}.${safeExt}`;

    const contentType =
      file.type && ALLOWED_MIME_TYPES.has(file.type)
        ? file.type
        : safeExt === "png"
          ? "image/png"
          : safeExt === "webp"
            ? "image/webp"
            : "image/jpeg";

    const { error } = await supabase.storage
      .from("trosari-media")
      .upload(filePath, file, { upsert: true, contentType });

    if (error) {
      setUploadError(`Gagal mengunggah foto: ${error.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("trosari-media")
      .getPublicUrl(filePath);

    onChange(data.publicUrl);
    setUploading(false);
    e.target.value = "";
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
          placeholder="https://... atau unggah foto (JPG/PNG/WebP)"
          className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md"
        />
        <label className="inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 min-h-[44px] bg-surface-subtle text-on-surface border border-outline-variant hover:bg-primary-container hover:text-primary cursor-pointer transition-colors duration-150 ease-out font-body text-label-lg whitespace-nowrap">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>{uploading ? "Mengunggah..." : "Unggah Foto"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>
      {uploadError ? (
        <p className="font-body text-body-sm text-error">{uploadError}</p>
      ) : null}
      {value ? (
        <img
          src={value}
          alt="Pratinjau foto"
          className="w-full max-w-xs h-32 object-cover rounded border border-outline-variant"
        />
      ) : null}
    </div>
  );
}
