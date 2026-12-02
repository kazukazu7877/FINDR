import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdminClient } from "@/lib/supabase/admin";
import { UserProfile } from "@/types/database";

export const ACCESS_COOKIE = "findr_access_token";
export const REFRESH_COOKIE = "findr_refresh_token";

const IS_PROD = process.env.NODE_ENV === "production";

export interface AuthenticatedContext {
  profile: UserProfile;
  isStaff: boolean;
  refreshedTokens?: { accessToken: string; refreshToken: string };
}

export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  res.cookies.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  res.cookies.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(REFRESH_COOKIE, "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Basic CSRF check for mutating requests: if an Origin header is present,
 * ensure its host matches the request Host header.
 */
export function isValidOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

/**
 * Verifies the incoming request's HTTP-only Supabase JWT cookie using
 * Supabase Auth (`getUser(jwt)`), refreshes if expired, and loads the
 * authoritative `public.users` row. Never trusts client-supplied IDs or roles.
 */
export async function getAuthenticatedUser(
  req?: NextRequest
): Promise<AuthenticatedContext | null> {
  if (req && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    if (!isValidOrigin(req)) return null;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return null;
  }

  const supabase = getAdminClient();
  let email: string | undefined;
  let refreshedTokens: { accessToken: string; refreshToken: string } | undefined;

  if (accessToken) {
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (!error && data.user?.email) {
      email = data.user.email.toLowerCase();
    }
  }

  if (!email && refreshToken) {
    const { data: refData, error: refErr } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!refErr && refData.session && refData.user?.email) {
      email = refData.user.email.toLowerCase();
      refreshedTokens = {
        accessToken: refData.session.access_token,
        refreshToken: refData.session.refresh_token,
      };
    }
  }

  if (!email) return null;

  const { data: profile, error: profileErr } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (profileErr || !profile) return null;

  const typedProfile = profile as UserProfile;
  const isStaff =
    typedProfile.role === "staff" || typedProfile.role === "supervisor";

  return {
    profile: {
      ...typedProfile,
      name: typedProfile.full_name,
    },
    isStaff,
    refreshedTokens,
  };
}

export async function requireAuth(req: NextRequest): Promise<
  | { ok: true; auth: AuthenticatedContext }
  | { ok: false; response: NextResponse }
> {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !isValidOrigin(req)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden origin" }, { status: 403 }),
    };
  }
  const auth = await getAuthenticatedUser(req);
  if (!auth) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { ok: true, auth };
}

export async function requireStaff(req: NextRequest): Promise<
  | { ok: true; auth: AuthenticatedContext }
  | { ok: false; response: NextResponse }
> {
  const res = await requireAuth(req);
  if (!res.ok) return res;
  if (!res.auth.isStaff) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: Staff or Supervisor role required" },
        { status: 403 }
      ),
    };
  }
  return res;
}
