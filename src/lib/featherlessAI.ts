const FEATHERLESS_BASE_URL = "https://api.featherless.ai/v1";
const FEATHERLESS_MODEL = "Qwen/Qwen3-8B";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  const apiKey = import.meta.env.VITE_FEATHERLESS_API_KEY;

  const response = await fetch(`${FEATHERLESS_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: FEATHERLESS_MODEL,
      messages,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Featherless AI error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content as string;
}
