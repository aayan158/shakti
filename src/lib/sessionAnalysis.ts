import { sendChatMessage } from "@/lib/featherlessAI";

const DEEPGRAM_API_KEY = import.meta.env.VITE_DEEPGRAM_API_KEY as string;

/** Transcribe the audio from a video file using Deepgram Nova-2. */
async function transcribeVideo(file: File): Promise<string> {
  const response = await fetch(
    "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true",
    {
      method: "POST",
      headers: {
        Authorization: `Token ${DEEPGRAM_API_KEY}`,
        "Content-Type": file.type || "video/mp4",
      },
      body: file,
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Deepgram error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const transcript =
    (data?.results?.channels?.[0]?.alternatives?.[0]?.transcript as string) ?? "";

  if (!transcript.trim())
    throw new Error("Deepgram returned an empty transcript — the video may have no audio.");
  return transcript;
}

/** Use Featherless AI to summarize a workout transcript and grade the session. */
async function summarizeWorkout(transcript: string, title?: string): Promise<string> {
  const context = title
    ? `The following is a transcript from a workout session titled "${title}":\n\n${transcript}`
    : `The following is a transcript from a workout session:\n\n${transcript}`;

  return sendChatMessage([
    {
      role: "system",
      content:
        "You are an expert fitness coach and sports analyst. Given a workout session transcript, produce structured session notes with the following sections:\n\n" +
        "**Session Summary** — 2-3 sentences covering what was discussed or performed.\n" +
        "**Exercises & Volume** — list any exercises, sets, reps, or weights mentioned.\n" +
        "**Key Observations** — coaching notes on form cues, mindset, effort level, or technique.\n" +
        "**Workout Grade** — score out of 10 with a one-sentence justification.\n" +
        "**Recommendations** — 2-3 actionable points for the next session.\n\n" +
        "Be concise, direct, and use the formatting above. If the transcript contains no workout content, say so.",
    },
    {
      role: "user",
      content: context,
    },
  ]);
}

export const TRANSCRIPT_SEPARATOR = "\n\n---RAW_TRANSCRIPT---\n\n";

/**
 * Full pipeline: Deepgram transcription → Featherless AI session notes + grade.
 * Returns a combined string (notes + separator + raw transcript) for storage
 * in the single `transcript` DB field.
 */
export async function analyzeSessionVideo(
  file: File,
  title?: string
): Promise<{ stored: string }> {
  const transcript = await transcribeVideo(file);
  const notes = await summarizeWorkout(transcript, title);
  return { stored: notes + TRANSCRIPT_SEPARATOR + transcript };
}

/** Split stored value back into notes + raw transcript for display. */
export function parseStoredTranscript(stored: string): { notes: string; rawTranscript: string } {
  const idx = stored.indexOf(TRANSCRIPT_SEPARATOR);
  if (idx === -1) return { notes: stored, rawTranscript: "" };
  return {
    notes: stored.slice(0, idx).trim(),
    rawTranscript: stored.slice(idx + TRANSCRIPT_SEPARATOR.length).trim(),
  };
}
