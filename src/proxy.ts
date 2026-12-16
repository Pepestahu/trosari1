import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const ADMIN_SESSION_COOKIE = "trosari_admin_last_active";
const ADMIN_IDLE_LIMIT_MS = 30 * 60 * 1000;

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { pathname } = request.nextUrl;

  if (!isSupabaseConfigured()) {
    if (pathname.startsWith("/admin")) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (pathname.startsWith("/admin")) {
      if (!user) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }

      const lastActiveRaw = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
      const lastActive = lastActiveRaw ? Number(lastActiveRaw) : NaN;
      const isExpired =
        !lastActiveRaw ||
        Number.isNaN(lastActive) ||
        Date.now() - lastActive > ADMIN_IDLE_LIMIT_MS;

      if (isExpired) {
        await supabase.auth.signOut();
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.searchParams.set("reason", "expired");
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.cookies.delete(ADMIN_SESSION_COOKIE);
        supabaseResponse.cookies.getAll().forEach((c) => {
          redirectRes.cookies.set(c);
        });
        return redirectRes;
      }

      supabaseResponse.cookies.set(ADMIN_SESSION_COOKIE, String(Date.now()), {
        path: "/",
        sameSite: "lax",
      });
    }

    if (pathname === "/login" && user) {
      const lastActiveRaw = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
      const lastActive = lastActiveRaw ? Number(lastActiveRaw) : NaN;
      const isValidSession =
        Boolean(lastActiveRaw) &&
        !Number.isNaN(lastActive) &&
        Date.now() - lastActive <= ADMIN_IDLE_LIMIT_MS;

      if (isValidSession) {
        const adminUrl = request.nextUrl.clone();
        adminUrl.pathname = "/admin";
        adminUrl.search = "";
        return NextResponse.redirect(adminUrl);
      }
    }
  } catch {
    if (pathname.startsWith("/admin")) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
