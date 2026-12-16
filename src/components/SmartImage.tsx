"use client";

import { useEffect, useState, type ImgHTMLAttributes } from "react";

function isHeicUrl(url: string): boolean {
  const clean = url.split("?")[0].split("#")[0].toLowerCase();
  return clean.endsWith(".heic") || clean.endsWith(".heif");
}

export function SmartImage({
  src,
  alt,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const rawSrc = typeof src === "string" ? src : "";
  const needsConversion = Boolean(rawSrc && isHeicUrl(rawSrc));
  const [resolvedSrc, setResolvedSrc] = useState<string>(
    needsConversion ? "" : rawSrc
  );

  useEffect(() => {
    if (!rawSrc) {
      setResolvedSrc("");
      return;
    }

    if (!isHeicUrl(rawSrc)) {
      setResolvedSrc(rawSrc);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    async function convertHeic() {
      try {
        const res = await fetch(rawSrc);
        if (!res.ok) return;
        const blob = await res.blob();
        const heic2any = (await import("heic2any")).default;
        const converted = await heic2any({
          blob,
          toType: "image/jpeg",
          quality: 0.85,
        });
        const outBlob = Array.isArray(converted) ? converted[0] : converted;
        objectUrl = URL.createObjectURL(outBlob);
        if (!cancelled) {
          setResolvedSrc(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        if (!cancelled) {
          setResolvedSrc(rawSrc);
        }
      }
    }

    convertHeic();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [rawSrc]);

  if (!resolvedSrc) {
    return (
      <div
        aria-label={alt}
        className={`${props.className ?? ""} bg-surface-subtle`}
      />
    );
  }

  return <img src={resolvedSrc} alt={alt} {...props} />;
}
