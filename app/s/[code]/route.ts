import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { resolveShareLink } from "@/features/sharing/services/share-link.service";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  const { code } = params;

  // Basic validation
  if (!code || !/^[a-zA-Z0-9_-]{4,16}$/.test(code)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ??
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;

    const resolved = await resolveShareLink(code, baseUrl);

    if (!resolved) {
      // Link not found, expired, or inactive — redirect to home
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.redirect(resolved.url);
  } catch {
    return NextResponse.redirect(new URL("/", request.url));
  }
}
