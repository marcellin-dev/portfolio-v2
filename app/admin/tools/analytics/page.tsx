import { cookies } from "next/headers";
import { verifySession } from "@/lib/admin/auth";
import { redirect } from "next/navigation";
import ToolAnalyticsDashboard from "@/components/admin/tools/ToolAnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function ToolAnalyticsPage({
  searchParams,
}: {
  searchParams: { tool?: string; mode?: string; locale?: string; from?: string; to?: string; page?: string };
}) {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin/login");

  const { prisma } = await import("@/infrastructure/database/prisma");

  const tool = searchParams.tool ?? "automation-roi";
  const mode = searchParams.mode;
  const locale = searchParams.locale;
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const perPage = 50;

  const where = {
    toolId: tool,
    ...(mode ? { mode } : {}),
    ...(locale ? { locale } : {}),
    ...(searchParams.from || searchParams.to
      ? {
          createdAt: {
            ...(searchParams.from ? { gte: new Date(searchParams.from) } : {}),
            ...(searchParams.to ? { lte: new Date(searchParams.to + "T23:59:59Z") } : {}),
          },
        }
      : {}),
  };

  const [total, events, stats] = await Promise.all([
    prisma.toolUsageEvent.count({ where }),

    prisma.toolUsageEvent.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),

    prisma.toolUsageEvent.groupBy({
      by: ["mode"],
      where: { toolId: tool },
      _count: { mode: true },
    }),
  ]);

  const quickCount = stats.find((s: { mode: string; _count: { mode: number } }) => s.mode === "quick")?._count.mode ?? 0;
  const advancedCount = stats.find((s: { mode: string; _count: { mode: number } }) => s.mode === "advanced")?._count.mode ?? 0;

  // Compute aggregates from stored resultSummary
  const allEvents = await prisma.toolUsageEvent.findMany({
    where: { toolId: tool },
    select: { resultSummary: true },
  });

  let sumRoi = 0;
  let sumNpv = 0;
  let roiCount = 0;

  for (const e of allEvents) {
    const s = e.resultSummary as Record<string, unknown>;
    if (typeof s.roiFinancial === "number" && isFinite(s.roiFinancial)) {
      sumRoi += s.roiFinancial;
      sumNpv += typeof s.npvFinancial === "number" ? s.npvFinancial : 0;
      roiCount++;
    }
  }

  const avgRoi = roiCount > 0 ? Math.round(sumRoi / roiCount) : null;
  const avgNpv = roiCount > 0 ? Math.round(sumNpv / roiCount) : null;

  return (
    <ToolAnalyticsDashboard
      events={events.map((e) => ({
        id: e.id,
        mode: e.mode,
        locale: e.locale,
        input: e.input as Record<string, unknown>,
        resultSummary: e.resultSummary as Record<string, number>,
        userAgent: e.userAgent ?? null,
        createdAt: e.createdAt.toISOString(),
      }))}
      total={total}
      page={page}
      perPage={perPage}
      quickCount={quickCount}
      advancedCount={advancedCount}
      avgRoi={avgRoi}
      avgNpv={avgNpv}
      filters={{ tool, mode, locale, from: searchParams.from, to: searchParams.to }}
    />
  );
}
