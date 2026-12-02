import { NextRequest, NextResponse } from "next/server";
import { getNotifications, markNotificationAsRead } from "@/lib/db/queries";
import { requireAuth } from "@/lib/auth/server";
import { getAdminClient } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const authRes = await requireAuth(req);
  if (!authRes.ok) return authRes.response;

  // Always scope notifications to the verified authenticated user
  const notifications = await getNotifications(authRes.auth.profile.id);
  return NextResponse.json({ notifications });
}

export async function PATCH(req: NextRequest) {
  try {
    const authRes = await requireAuth(req);
    if (!authRes.ok) return authRes.response;

    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
    }

    const notifId = parseInt(String(id), 10);
    if (Number.isNaN(notifId)) {
      return NextResponse.json({ error: "Invalid notification id" }, { status: 400 });
    }

    // Ownership check: verify the notification belongs to the caller
    const supabase = getAdminClient();
    const { data: notif } = await supabase
      .from("notifications")
      .select("id, user_id")
      .eq("id", notifId)
      .single();

    if (!notif) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }
    if (!authRes.auth.isStaff && notif.user_id !== authRes.auth.profile.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const ok = await markNotificationAsRead(notifId);
    return NextResponse.json({ success: ok });
  } catch (err: unknown) {
    console.error("PATCH /api/notifications error:", err);
    return NextResponse.json({ error: "Internal notification update error" }, { status: 500 });
  }
}
