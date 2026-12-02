import { NextRequest, NextResponse } from "next/server";
import { getUserProfile, updateUserProfile, logAuditEvent } from "@/lib/db/queries";
import { requireAuth } from "@/lib/auth/server";

export async function GET(req: NextRequest) {
  const authRes = await requireAuth(req);
  if (!authRes.ok) return authRes.response;

  const { auth } = authRes;
  const { searchParams } = new URL(req.url);
  const requestedId = searchParams.get("userId")
    ? parseInt(searchParams.get("userId")!, 10)
    : auth.profile.id;

  // Students can only view their own profile; staff may inspect requested profile
  if (!auth.isStaff && requestedId !== auth.profile.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const profile = await getUserProfile(requestedId);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  try {
    const authRes = await requireAuth(req);
    if (!authRes.ok) return authRes.response;

    const { auth } = authRes;
    const body = await req.json();
    const { full_name, phone, academic_year, branch, section } = body;

    // Always update the authenticated user's own profile; never trust body.userId or body.role
    const updated = await updateUserProfile(auth.profile.id, {
      full_name: full_name?.trim(),
      phone: phone?.trim(),
      academic_year: academic_year?.trim(),
      branch: branch?.trim(),
      section: section?.trim(),
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
    }

    await logAuditEvent(updated.full_name, "Updated Profile", "user", updated.id);

    return NextResponse.json({ success: true, profile: updated });
  } catch (err: unknown) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Internal profile error" }, { status: 500 });
  }
}
