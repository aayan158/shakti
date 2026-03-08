import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Activity, Brain, Apple, Star, MessageSquare } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface FeedbackEntry {
  id: string;
  created_at: string;
  session_name: string;
  coach_id: string;
  coachName?: string;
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

const TraineeFeedback = () => {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchFeedback = async () => {
      const { data } = await supabase
        .from("feedback")
        .select("*")
        .eq("trainee_id", user.id)
        .order("created_at", { ascending: false });

      if (!data) { setLoading(false); return; }

      const ids = [...new Set(data.map((f) => f.coach_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", ids);

      const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
      setFeedback(data.map((f) => ({ ...f, coachName: nameMap[f.coach_id] || "Coach" })));
      setLoading(false);
    };

    fetchFeedback();
  }, [user]);

  return (
    <PageWrapper title="Feedback" subtitle="Feedback from your coach">
      {loading ? (
        <GlassCard>
          <div className="py-12 text-center text-sm text-muted-foreground">Loading feedback...</div>
        </GlassCard>
      ) : feedback.length === 0 ? (
        <GlassCard>
          <div className="py-12 text-center">
            <MessageSquare className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No feedback yet. Your coach will send feedback here.</p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {feedback.map((f) => (
            <GlassCard key={f.id}>
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="font-heading font-semibold text-foreground">{f.session_name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    From <span className="text-accent font-medium">{f.coachName}</span> · {new Date(f.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </p>
                </div>
              </div>

              {/* Sections */}
              <div className="grid sm:grid-cols-2 gap-4">
                {SECTIONS.map(({ key, label, icon: Icon, color, bg, border }) => {
                  const content = f[key as keyof FeedbackEntry] as string | null;
                  return (
                    <div key={key} className={`rounded-lg border ${border} ${bg} p-4`}>
                      <p className={`text-xs font-semibold mb-2 flex items-center gap-1.5 ${color}`}>
                        <Icon className="h-3.5 w-3.5" /> {label}
                      </p>
                      {content ? (
                        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{content}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">No feedback in this area.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </PageWrapper>
  );
};

export default TraineeFeedback;
