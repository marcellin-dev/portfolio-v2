import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    const { getSecureDownloadUrl } = await import(
      "@/features/resources/services/resource.service"
    );
    const url = await getSecureDownloadUrl(id);
    if (!url) {
      return NextResponse.json({ error: "Not found or not accessible" }, { status: 404 });
    }
    return NextResponse.redirect(url);
  } catch (err) {
    console.error("[download]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
