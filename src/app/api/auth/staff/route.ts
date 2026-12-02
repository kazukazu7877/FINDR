import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { setAuthCookies } from "@/lib/auth/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const supabase = getAdminClient();

    // 1. Authenticate with Supabase Auth
    const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authErr) {
      console.error("Supabase Auth staff error:", authErr);
      if (
        authErr.name === "AuthRetryableFetchError" ||
        authErr.status === 0 ||
        authErr.message?.includes("fetch failed")
      ) {
        return NextResponse.json(
          {
            error:
              "Unable to reach Supabase authentication server. Your Supabase project (azjyyijcrqqqjbpifgcb) is currently paused or inactive in your Supabase dashboard. Please click 'Restore project' in Supabase to resume it.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: "Invalid staff credentials." },
        { status: 401 }
      );
    }

    // 2. Verify staff or supervisor role in public.users using a fresh admin client
    // (signInWithPassword mutates the client instance's in-memory session to the user's JWT)
    const adminDb = getAdminClient();
    const { data: profile, error: profileErr } = await adminDb
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

    if (profileErr || !profile) {
      return NextResponse.json(
        { error: "Authorized profile not found in system." },
        { status: 403 }
      );
    }

    if (profile.role !== "staff" && profile.role !== "supervisor") {
      return NextResponse.json(
        { error: "Access denied. Staff or Supervisor role required." },
        { status: 403 }
      );
    }

    const res = NextResponse.json({
      success: true,
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.full_name,
        full_name: profile.full_name,
        role: profile.role,
        academic_year: profile.academic_year || "Staff",
        branch: profile.branch || "Campus Administration",
        section: profile.section || "A",
        phone: profile.phone || "",
      },
    });
    if (authData.session) {
      setAuthCookies(res, authData.session.access_token, authData.session.refresh_token);
    }
    return res;
  } catch (err: unknown) {
    console.error("Staff auth error:", err);
    return NextResponse.json(
      { error: "Internal authentication error" },
      { status: 500 }
    );
  }
}
