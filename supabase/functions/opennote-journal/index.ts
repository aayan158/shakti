import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENNOTE_BASE_URL = "https://api.opennote.com/v1";
const OPENNOTE_API_KEY = Deno.env.get("OPENNOTE_API_KEY") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();

    const response = await fetch(`${OPENNOTE_BASE_URL}/journals`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENNOTE_API_KEY}`,
      },
      body: formData,
    });

    const responseText = await response.text();
    console.log(`[Opennote] POST /journals -> ${response.status}:`, responseText);

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `Opennote ${response.status}: ${responseText}` }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(responseText);
    } catch {
      return new Response(
        JSON.stringify({ notes: responseText || null }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const inner =
      (data.journal as Record<string, unknown>) ??
      (data.data as Record<string, unknown>) ??
      data;

    const journalId = inner.id as string | undefined;
    const status = inner.status as string | undefined;

    if (journalId && (status === "processing" || status === "pending" || status === "queued")) {
      console.log(`[Opennote] Async processing, polling id: ${journalId}`);
      const polledData = await pollJournal(journalId);
      return new Response(
        JSON.stringify(polledData),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[Opennote Edge Function Error]", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function pollJournal(
  id: string,
  maxAttempts = 30,
  intervalMs = 4000
): Promise<Record<string, unknown>> {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, intervalMs));

    const res = await fetch(`${OPENNOTE_BASE_URL}/journals/${id}`, {
      headers: { Authorization: `Bearer ${OPENNOTE_API_KEY}` },
    });

    if (!res.ok) {
      console.warn(`Poll attempt ${i + 1} failed: ${res.status}`);
      continue;
    }

    const data = await res.json() as Record<string, unknown>;
    console.log(`Poll attempt ${i + 1}:`, JSON.stringify(data));

    const inner =
      (data.journal as Record<string, unknown>) ??
      (data.data as Record<string, unknown>) ??
      data;

    const status = inner.status as string | undefined;

    if (!status || status === "completed" || status === "done" || status === "ready" || status === "success") {
      return data;
    }

    if (status === "processing" || status === "pending" || status === "queued") {
      continue;
    }

    return data;
  }

  throw new Error("Opennote timed out waiting for notes.");
}
