import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Bot, Send, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";

const tips = [
  "Ask about a trainee's progress",
  "Get workout suggestions",
  "Analyze performance trends",
  "Generate feedback templates",
];

const AIAssistant = () => {
  const [input, setInput] = useState("");

  const messages = [
    { role: "assistant", text: "Hello Coach! I'm your AI assistant. How can I help you today?" },
    { role: "user", text: "How is Sarah's squat progress?" },
    { role: "assistant", text: "This is a placeholder response. AI functionality will be integrated in a future update. Sarah's squat data would appear here with detailed analysis." },
  ];

  return (
    <PageWrapper title="AI Assistant" subtitle="Your intelligent coaching companion">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Chat */}
        <div className="lg:col-span-3">
          <GlassCard className="h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}>
                    {m.role === "assistant" && <Bot className="h-4 w-4 mb-1 text-primary" />}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your AI assistant..."
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
              <button className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 shrink-0">
                <Send className="h-4 w-4" />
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
              <button key={t} onClick={() => setInput(t)}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm text-foreground">
                {t}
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

export default AIAssistant;
