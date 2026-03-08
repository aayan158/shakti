import { useState, useRef, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Bot, Send, Lightbulb, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { sendChatMessage, ChatMessage } from "@/lib/featherlessAI";

const SYSTEM_PROMPT =
  "You are an expert AI assistant for fitness coaches named Shakti Assistant. You help coaches with trainee progress analysis, workout programming, performance feedback, periodization strategies, and coaching best practices. Keep your answers data-driven, professional, and actionable. If asked something unrelated to coaching or fitness, politely redirect the conversation.";

const tips = [
  "Ask about a trainee's progress",
  "Get workout suggestions",
  "Analyze performance trends",
  "Generate feedback templates",
];

interface DisplayMessage {
  role: "user" | "assistant";
  text: string;
}

const AIAssistant = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      role: "assistant",
      text: "Hello Coach! I'm your AI assistant. How can I help you today?",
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
    <PageWrapper title="AI Assistant" subtitle="Your intelligent coaching companion">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Chat */}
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
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <Bot className="h-4 w-4 mb-1 text-primary" />
                    )}
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-foreground p-3 rounded-lg text-sm flex items-center gap-2">
                    <Bot className="h-4 w-4 text-primary" />
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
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
                placeholder="Ask your AI assistant..."
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Tips */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-warning" /> Suggestions
          </h3>
          <div className="space-y-2">
            {tips.map((t) => (
              <button
                key={t}
                onClick={() => setInput(t)}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm text-foreground"
              >
                {t}
              </button>
            ))}
          </div>
          <div className="mt-6 p-3 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-xs text-primary">
              Powered by Qwen3-8B via Featherless AI
            </p>
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default AIAssistant;
