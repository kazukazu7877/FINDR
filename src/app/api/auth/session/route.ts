import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, setAuthCookies } from "@/lib/auth/server";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(req);
    if (!auth) {
      return NextResponse.json({ user: null });
    }

    const res = NextResponse.json({ user: auth.profile });
    if (auth.refreshedTokens) {
      setAuthCookies(
        res,
        auth.refreshedTokens.accessToken,
        auth.refreshedTokens.refreshToken
      );
    }
    return res;
  } catch (err) {
    console.error("GET /api/auth/session error:", err);
    return NextResponse.json({ user: null });
  }
}
