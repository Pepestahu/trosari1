"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reason") === "expired") {
      setInfoMsg(
        "Sesi pengelola telah berakhir karena website ditutup atau tidak ada aktivitas. Silakan masuk kembali."
      );
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setErrorMsg(
        "Konfigurasi Supabase belum aktif. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY sudah diisi di Vercel lalu Redeploy."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message === "Invalid login credentials") {
          setErrorMsg("Email atau kata sandi tidak sesuai.");
        } else if (error.message.toLowerCase().includes("email not confirmed")) {
          setErrorMsg(
            "Email belum dikonfirmasi. Aktifkan 'Auto Confirm User' di Supabase Authentication → Users."
          );
        } else {
          setErrorMsg(error.message);
        }
        setLoading(false);
        return;
      }

      document.cookie = `trosari_admin_last_active=${Date.now()}; path=/; SameSite=Lax`;

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      const target = next && next.startsWith("/") ? next : "/admin";
      window.location.assign(target);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi layanan autentikasi."
      );
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col items-center justify-center">
      <div className="w-full max-w-md bg-surface-card text-on-surface border border-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
            Masuk Pengelola
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Masuk dengan akun pengelola Padukuhan Trosari 1 untuk mengelola data wisata, UMKM, lokasi penting, dan artikel.
          </p>
        </div>

        {infoMsg ? (
          <p
            role="status"
            className="p-3 rounded bg-secondary-container text-on-secondary-container border border-secondary/30 font-body text-body-sm"
          >
            {infoMsg}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-email"
              className="font-body text-label-lg text-on-surface"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@trosari1.id"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="font-body text-label-lg text-on-surface"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            />
          </div>

          {errorMsg ? (
            <p
              role="alert"
              className="p-3 rounded bg-primary-container text-on-primary-container border border-error/30 font-body text-body-sm"
            >
              {errorMsg}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded px-5 py-3 min-h-[44px] bg-primary text-on-primary hover:bg-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 ease-out font-body text-label-lg"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? "Memproses..." : "Masuk ke Panel Admin"}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-outline-variant">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-primary font-body text-label-lg hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
