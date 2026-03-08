import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Activity, Brain, Apple, Star, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Athlete {
  id: string;
  full_name: string;
}

interface FeedbackEntry {
  id: string;
  created_at: string;
  session_name: string;
  trainee_id: string;
  traineeName?: string;
  form_feedback: string | null;
  mental_feedback: string | null;
  nutrition_feedback: string | null;
  overall_thoughts: string | null;
}

const SECTIONS = [
  { key: "form_feedback", label: "Form Feedback", icon: Activity, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
  { key: "mental_feedback", label: "Mental Feedback", icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  { key: "nutrition_feedback", label: "Nutritional Feedback", icon: Apple, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20" },
  { key: "overall_thoughts", label: "Overall Workout Thoughts", icon: Star, color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" },
] as const;

const CoachFeedback = () => {
  const { user } = useAuth();
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [history, setHistory] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

  const toggleSection = (key: string) => {
    setActiveKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) { next.delete(key); setForm((f) => ({ ...f, [key]: "" })); }
      else next.add(key);
      return next;
    });
  };

  const [form, setForm] = useState({
    trainee_id: "",
    session_name: "",
    form_feedback: "",
    mental_feedback: "",
    nutrition_feedback: "",
    overall_thoughts: "",
  });

  const fetchHistory = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("feedback")
      .select("*")
      .eq("coach_id", user.id)
      .order("created_at", { ascending: false });

    if (!data) { setLoading(false); return; }

    const ids = [...new Set(data.map((f) => f.trainee_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", ids);

    const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
    setHistory(data.map((f) => ({ ...f, traineeName: nameMap[f.trainee_id] || "Unknown" })));
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;

    const fetchAthletes = async () => {
      const { data: links } = await supabase
        .from("coach_trainees")
        .select("trainee_id")
        .eq("coach_id", user.id);
      if (!links?.length) return;
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", links.map((l) => l.trainee_id));
      setAthletes(profiles || []);
    };

    fetchAthletes();
    fetchHistory();
  }, [user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.trainee_id) return;

    if (activeKeys.size === 0) {
      toast.error("Please select at least one feedback category.");
      return;
    }
    const hasContent = form.form_feedback || form.mental_feedback || form.nutrition_feedback || form.overall_thoughts;
    if (!hasContent) {
      toast.error("Please write feedback in at least one selected section.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("feedback").insert({
      coach_id: user.id,
      trainee_id: form.trainee_id,
      session_name: form.session_name || "General",
      message: "Structured feedback",
      category: "structured",
      form_feedback: form.form_feedback || null,
      mental_feedback: form.mental_feedback || null,
      nutrition_feedback: form.nutrition_feedback || null,
      overall_thoughts: form.overall_thoughts || null,
    });

    if (error) {
      toast.error("Failed to send feedback.");
    } else {
      toast.success("Feedback sent successfully!");
      setForm({ trainee_id: "", session_name: "", form_feedback: "", mental_feedback: "", nutrition_feedback: "", overall_thoughts: "" });
      setActiveKeys(new Set());
      fetchHistory();
    }
    setSubmitting(false);
  };

  return (
    <PageWrapper title="Feedback" subtitle="Send structured feedback to your athletes">
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Send feedback form */}
        <div>
          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-5">Send Feedback</h3>
            <form onSubmit={handleSend} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Athlete</label>
                  <select
                    value={form.trainee_id}
                    onChange={(e) => setForm({ ...form, trainee_id: e.target.value })}
                    required
                    className="w-full h-10 px-3 rounded-md bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Select athlete...</option>
                    {athletes.map((a) => (
                      <option key={a.id} value={a.id}>{a.full_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Session / Date (optional)</label>
                  <Input
                    value={form.session_name}
                    onChange={(e) => setForm({ ...form, session_name: e.target.value })}
                    placeholder="e.g. Squat Day — Mar 8"
                    className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Section toggles */}
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Select feedback categories</label>
                <div className="flex flex-wrap gap-2">
                  {SECTIONS.map(({ key, label, icon: Icon, color, border, bg }) => {
                    const active = activeKeys.has(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleSection(key)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          active ? `${bg} ${border} ${color}` : "bg-muted border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        <Icon className="h-3 w-3" /> {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active section textareas */}
              {SECTIONS.filter(({ key }) => activeKeys.has(key)).map(({ key, label, icon: Icon, color, bg, border }) => (
                <div key={key} className={`rounded-lg border ${border} ${bg} p-4`}>
                  <label className={`text-xs font-semibold mb-2 flex items-center gap-1.5 ${color}`}>
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </label>
                  <textarea
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={`Write ${label.toLowerCase()}...`}
                    rows={3}
                    className="w-full bg-transparent text-foreground text-sm placeholder:text-muted-foreground resize-none focus:outline-none"
                  />
                </div>
              ))}

              {activeKeys.size === 0 && (
                <p className="text-xs text-muted-foreground text-center py-2">
                  Select at least one category above to write feedback.
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting || !form.trainee_id}
                className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? "Sending..." : "Send Feedback"}
              </Button>
            </form>
          </GlassCard>
        </div>

        {/* Feedback history */}
        <div>
          <GlassCard className="h-full">
            <h3 className="font-heading font-semibold text-foreground mb-5">Feedback History</h3>
            {loading ? (
              <div className="py-8 text-center text-sm text-muted-foreground">Loading...</div>
            ) : history.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">No feedback sent yet.</div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
                {history.map((f) => (
                  <div key={f.id} className="rounded-lg border border-border bg-muted/20 overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                      onClick={() => setExpandedId(expandedId === f.id ? null : f.id)}
                    >
                      <div>
                        <p className="text-sm font-semibold text-foreground">{f.traineeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {f.session_name} · {new Date(f.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      {expandedId === f.id
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                    </button>

                    {expandedId === f.id && (
                      <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                        {SECTIONS.map(({ key, label, icon: Icon, color, bg, border: b }) =>
                          f[key as keyof FeedbackEntry] ? (
                            <div key={key} className={`rounded-lg ${bg} border ${b} p-3`}>
                              <p className={`text-xs font-semibold mb-1 flex items-center gap-1.5 ${color}`}>
                                <Icon className="h-3 w-3" /> {label}
                              </p>
                              <p className="text-sm text-foreground whitespace-pre-wrap">
                                {f[key as keyof FeedbackEntry] as string}
                              </p>
                            </div>
                          ) : null
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </PageWrapper>
  );
};

export default CoachFeedback;
