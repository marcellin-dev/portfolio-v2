import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { toolId, sessionId, mode, locale, input, resultSummary } = body;

    if (!toolId || !sessionId || !mode || !input) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }

    const userAgent = req.headers.get("user-agent") ?? undefined;

    await prisma.toolUsageEvent.create({
      data: {
        toolId,
        sessionId,
        mode,
        locale: locale ?? "fr",
        input,
        resultSummary: resultSummary ?? {},
        userAgent,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
