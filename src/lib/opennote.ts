import { supabase } from "@/integrations/supabase/client";

/** Extract notes text from any response shape Opennote might return */
export function extractNotes(data: Record<string, unknown>): string | null {
  console.log("[Opennote] Extracting notes from:", JSON.stringify(data, null, 2));

  const inner =
    (data.journal as Record<string, unknown>) ??
    (data.data as Record<string, unknown>) ??
    data;

  const text =
    (inner.transcript as string) ??
    (inner.notes as string) ??
    (inner.summary as string) ??
    (inner.content as string) ??
    (inner.text as string) ??
    null;

  return text || null;
}

/**
 * Upload a video file to Opennote via Supabase Edge Function (avoids CORS).
 */
export async function createJournalFromVideo(
  file: File,
  title?: string
): Promise<{ notes: string | null; raw: Record<string, unknown> }> {
  const formData = new FormData();
  formData.append("video", file);
  if (title) formData.append("title", title);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

  const { data: { session } } = await supabase.auth.getSession();
  const authToken = session?.access_token ?? anonKey;

  const response = await fetch(`${supabaseUrl}/functions/v1/opennote-journal`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      apikey: anonKey,
    },
    body: formData,
  });

  const responseText = await response.text();
  console.log(`[Opennote Edge] → ${response.status}:`, responseText);

  if (!response.ok) {
    let errMsg = `Edge function error ${response.status}`;
    try {
      const errData = JSON.parse(responseText);
      errMsg = errData.error ?? errMsg;
    } catch { /* ignore */ }
    throw new Error(errMsg);
  }

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(responseText);
  } catch {
    return { notes: responseText || null, raw: {} };
  }

  return { notes: extractNotes(data), raw: data };
}
