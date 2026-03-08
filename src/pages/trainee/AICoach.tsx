import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Bot, Send, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";

const suggestions = [
  "How can I improve my squat form?",
  "What should I eat post-workout?",
  "Suggest a warm-up routine",
  "How to recover from muscle soreness?",
];

const AICoach = () => {
  const [input, setInput] = useState("");

  const messages = [
    { role: "assistant", text: "Hey! I'm your AI Coach. Ask me anything about training, nutrition, or recovery!" },
    { role: "user", text: "What's the best way to warm up before squats?" },
    { role: "assistant", text: "This is a placeholder response. AI functionality will be integrated in a future update. Warm-up recommendations would appear here." },
  ];

  return (
    <PageWrapper title="AI Coach" subtitle="Your personal training assistant">
      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <GlassCard className="h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                    m.role === "user"
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-foreground"
                  }`}>
                    {m.role === "assistant" && <Bot className="h-4 w-4 mb-1 text-accent" />}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your AI coach..."
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
              <button className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-accent-foreground hover:bg-accent/90 shrink-0">
                <Send className="h-4 w-4" />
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
              <button key={s} onClick={() => setInput(s)}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm text-foreground">
                {s}
              </button>
            ))}
          </div>
          <div className="mt-6 p-3 rounded-lg bg-warning/10 border border-warning/20">
            <p className="text-xs text-warning">AI features coming soon. This is a preview of the interface.</p>
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default AICoach;
