-- CreateTable
CREATE TABLE "tool_usage_events" (
    "id" TEXT NOT NULL,
    "tool_id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "input" JSONB NOT NULL,
    "result_summary" JSONB NOT NULL,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tool_usage_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tool_usage_events_tool_id_created_at_idx" ON "tool_usage_events"("tool_id", "created_at");

-- CreateIndex
CREATE INDEX "tool_usage_events_session_id_idx" ON "tool_usage_events"("session_id");
