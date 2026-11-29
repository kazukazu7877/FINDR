import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

/**
 * Proxies private Supabase Storage images through the server.
 *
 * Usage: /api/storage/[objectPath]
 *   e.g. /api/storage/reports/1794471374853_photo.jpg
 *
 * The findr-images bucket is private, so direct public URLs return 404.
 * This route uses the service-role key to fetch the object and streams
 * it back with correct Content-Type and aggressive caching headers.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;
    if (!segments || segments.length === 0) {
      return NextResponse.json({ error: "Missing object path" }, { status: 400 });
    }

    const objectPath = segments.join("/");
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "findr-images";
    const supabase = getAdminClient();

    const { data, error } = await supabase.storage
      .from(bucket)
      .download(objectPath);

    if (error || !data) {
      console.error("Storage proxy error:", error);
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const buffer = Buffer.from(await data.arrayBuffer());

    // Infer content type from extension
    const ext = objectPath.split(".").pop()?.toLowerCase() || "";
    const contentTypes: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      webp: "image/webp",
      svg: "image/svg+xml",
      avif: "image/avif",
    };
    const contentType = contentTypes[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "Content-Length": String(buffer.length),
      },
    });
  } catch (err) {
    console.error("Storage proxy exception:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
