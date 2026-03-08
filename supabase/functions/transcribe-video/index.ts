import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const DEEPGRAM_API_KEY = Deno.env.get("DEEPGRAM_API_KEY") ?? "";
const FEATHERLESS_API_KEY = Deno.env.get("FEATHERLESS_API_KEY") ?? "";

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
    const file = formData.get("video") as File | null;
    const title = (formData.get("title") as string) ?? "Workout Session";

    if (!file) {
      return new Response(JSON.stringify({ error: "No video file provided." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Step 1: Transcribe with Deepgram ────────────────────────────────────
    console.log(`[Deepgram] Transcribing "${title}" (${file.size} bytes, ${file.type})`);

    const audioBytes = await file.arrayBuffer();

    const dgRes = await fetch(
      "https://api.deepgram.com/v1/listen?smart_format=true&punctuate=true&utterances=false",
      {
        method: "POST",
        headers: {
          Authorization: `Token ${DEEPGRAM_API_KEY}`,
          "Content-Type": file.type || "video/mp4",
        },
        body: audioBytes,
      }
    );

    const dgText = await dgRes.text();
    console.log(`[Deepgram] → ${dgRes.status}:`, dgText.slice(0, 300));

    if (!dgRes.ok) {
      throw new Error(`Deepgram ${dgRes.status}: ${dgText}`);
    }

    const dgData = JSON.parse(dgText);
    const transcript: string =
      dgData?.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? "";

    if (!transcript.trim()) {
      return new Response(
        JSON.stringify({
          transcript: "",
          notes: "No speech detected in the video. Make sure the recording has clear audio.",
          grade: null,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Step 2: Analyze with Featherless AI ─────────────────────────────────
    console.log("[Featherless] Analyzing transcript...");

    const systemPrompt = `You are an expert sports performance coach and analyst.
You receive transcripts from workout sessions and produce structured coaching notes.
Always respond with valid JSON only — no markdown, no code blocks, just raw JSON.`;

    const userPrompt = `Analyze this workout session transcript and produce structured coaching notes.

Session title: "${title}"
Transcript:
"""
${transcript.slice(0, 8000)}
"""

Respond with this exact JSON structure:
{
  "summary": "2-3 sentence overview of the session",
  "exercises": ["list of exercises mentioned or performed"],
  "key_observations": ["3-5 bullet points about technique, effort, or performance"],
  "areas_for_improvement": ["2-3 specific actionable improvements"],
  "strengths": ["2-3 things the athlete did well"],
  "grade": "A letter grade from A+ to F based on overall workout quality",
  "grade_reasoning": "One sentence explaining the grade"
}`;

    const aiRes = await fetch("https://api.featherless.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FEATHERLESS_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "Qwen/Qwen3-8B",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    const aiText = await aiRes.text();
    console.log(`[Featherless] → ${aiRes.status}:`, aiText.slice(0, 300));

    if (!aiRes.ok) {
      // Still return transcript even if AI analysis fails
      return new Response(
        JSON.stringify({ transcript, notes: transcript, grade: null }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = JSON.parse(aiText);
    const rawContent: string = aiData?.choices?.[0]?.message?.content ?? "";

    // Extract JSON from response (strip any accidental markdown fences)
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    let analysis: Record<string, unknown> = {};
    if (jsonMatch) {
      try {
        analysis = JSON.parse(jsonMatch[0]);
      } catch {
        analysis = { summary: rawContent };
      }
    } else {
      analysis = { summary: rawContent };
    }

    // Format notes as readable text for storage
    const notes = formatNotes(analysis, title);

    return new Response(
      JSON.stringify({ transcript, notes, grade: analysis.grade ?? null, analysis }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[transcribe-video error]", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function formatNotes(a: Record<string, unknown>, title: string): string {
  const lines: string[] = [`📋 SESSION NOTES — ${title}`];

  if (a.summary) lines.push(`\n📝 Summary\n${a.summary}`);

  if (Array.isArray(a.exercises) && a.exercises.length > 0) {
    lines.push(`\n🏋️ Exercises\n${(a.exercises as string[]).map((e) => `• ${e}`).join("\n")}`);
  }

  if (Array.isArray(a.strengths) && a.strengths.length > 0) {
    lines.push(`\n✅ Strengths\n${(a.strengths as string[]).map((s) => `• ${s}`).join("\n")}`);
  }

  if (Array.isArray(a.key_observations) && a.key_observations.length > 0) {
    lines.push(`\n👁️ Key Observations\n${(a.key_observations as string[]).map((o) => `• ${o}`).join("\n")}`);
  }

  if (Array.isArray(a.areas_for_improvement) && a.areas_for_improvement.length > 0) {
    lines.push(`\n🎯 Areas for Improvement\n${(a.areas_for_improvement as string[]).map((i) => `• ${i}`).join("\n")}`);
  }

  if (a.grade) {
    lines.push(`\n🏆 Workout Grade: ${a.grade}`);
    if (a.grade_reasoning) lines.push(a.grade_reasoning as string);
  }

  return lines.join("\n");
}
