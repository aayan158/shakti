import { useState, useRef, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Bot, Send, Lightbulb, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { sendChatMessage, ChatMessage } from "@/lib/featherlessAI";

const SYSTEM_PROMPT =
  "You are an expert AI fitness coach named Shakti Coach. You help trainees with training advice, workout plans, nutrition guidance, and recovery strategies. Keep your answers practical, motivating, and concise. If asked something unrelated to fitness or health, politely redirect the conversation.";

const suggestions = [
  "How can I improve my squat form?",
  "What should I eat post-workout?",
  "Suggest a warm-up routine",
  "How to recover from muscle soreness?",
];

interface DisplayMessage {
  role: "user" | "assistant";
  text: string;
}

const AICoach = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      role: "assistant",
      text: "Hey! I'm your AI Coach. Ask me anything about training, nutrition, or recovery!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: DisplayMessage = { role: "user", text: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history: ChatMessage[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...updatedMessages.map((m) => ({ role: m.role, content: m.text })),
      ];

      const reply = await sendChatMessage(history);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I couldn't connect right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <PageWrapper title="AI Coach" subtitle="Your personal training assistant">
      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <GlassCard className="h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg text-sm whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <Bot className="h-4 w-4 mb-1 text-accent" />
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-foreground p-3 rounded-lg text-sm flex items-center gap-2">
                    <Bot className="h-4 w-4 text-accent" />
                    <Loader2 className="h-4 w-4 animate-spin text-accent" />
                    <span className="text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your AI coach..."
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-accent-foreground hover:bg-accent/90 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </GlassCard>
        </div>

        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-warning" /> Try Asking
          </h3>
          <div className="space-y-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-6 p-3 rounded-lg bg-accent/10 border border-accent/20">
            <p className="text-xs text-accent">
              Powered by Qwen3-8B via Featherless AI
            </p>
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default AICoach;
