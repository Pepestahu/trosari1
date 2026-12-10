"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  title: string;
  badge?: string;
  badgeClassName?: string;
  maxWidthClass?: string;
  closeLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  titleId,
  title,
  badge,
  badgeClassName = "bg-tertiary-container text-on-tertiary-container",
  maxWidthClass = "max-w-2xl",
  closeLabel = "Tutup dialog",
  children,
  footer,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby={titleId}
      className={`bg-surface-card text-on-surface border border-outline-variant rounded-lg p-0 m-auto ${maxWidthClass} w-[calc(100%-2rem)] shadow-lg backdrop:bg-on-surface/50`}
    >
      <header className="flex items-start justify-between gap-4 p-6 border-b border-outline-variant">
        <div className="flex flex-col gap-1 min-w-0">
          {badge ? (
            <span
              className={`inline-flex self-start items-center px-2.5 py-0.5 rounded-full font-body text-label-md ${badgeClassName}`}
            >
              {badge}
            </span>
          ) : null}
          <h2 id={titleId} className="font-headline text-headline-md text-on-surface">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle text-on-surface hover:bg-primary-container hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 ease-out shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <div className="p-6 flex flex-col gap-5 max-h-[70dvh] overflow-y-auto">
        {children}
      </div>

      {footer ? (
        <footer className="flex flex-wrap items-center justify-end gap-3 p-6 border-t border-outline-variant bg-surface">
          {footer}
        </footer>
      ) : null}
    </dialog>
  );
}
