import { useEffect, useState } from "react";
import { TrendingUp, Flame, MessageSquare, BarChart3, Activity, Brain, Apple, Star } from "lucide-react";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";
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
  { key: "form_feedback", label: "Form", icon: Activity, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
  { key: "mental_feedback", label: "Mental", icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  { key: "nutrition_feedback", label: "Nutrition", icon: Apple, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20" },
  { key: "overall_thoughts", label: "Overall", icon: Star, color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" },
] as const;

const TraineeDashboard = () => {
  const { user } = useAuth();
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [recentFeedback, setRecentFeedback] = useState<FeedbackEntry[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data } = await supabase
        .from("feedback")
        .select("*")
        .eq("trainee_id", user.id)
        .order("created_at", { ascending: false });

      if (!data) { setLoadingFeedback(false); return; }

      setFeedbackCount(data.length);

      // Enrich most recent 2 with coach name
      const recent = data.slice(0, 2);
      const ids = [...new Set(recent.map((f) => f.coach_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", ids);

      const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
      setRecentFeedback(recent.map((f) => ({ ...f, coachName: nameMap[f.coach_id] || "Coach" })));
      setLoadingFeedback(false);
    };

    fetchData();
  }, [user]);

  return (
    <PageWrapper title="My Dashboard" subtitle="Track your fitness journey">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Performance Score" value="--" icon={<TrendingUp className="h-5 w-5" />} trend="" delay={0} />
        <StatCard label="Workout Streak" value="0" icon={<Flame className="h-5 w-5" />} trend="" delay={0.1} />
        <StatCard label="Coach Feedback" value={feedbackCount} icon={<MessageSquare className="h-5 w-5" />} trend="" delay={0.2} />
        <StatCard label="Exercises Logged" value="0" icon={<BarChart3 className="h-5 w-5" />} trend="" delay={0.3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Progress Overview</h3>
          <div className="h-48 bg-muted/30 rounded-lg flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No data yet. Start logging workouts!</p>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Recent Feedback</h3>
          {loadingFeedback ? (
            <div className="h-48 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
          ) : recentFeedback.length === 0 ? (
            <div className="h-48 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">No feedback yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentFeedback.map((f) => (
                <div key={f.id} className="border border-border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-foreground truncate">{f.session_name}</p>
                    <span className="text-xs text-muted-foreground ml-2 shrink-0">
                      {new Date(f.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">From <span className="text-accent font-medium">{f.coachName}</span></p>
                  <div className="grid grid-cols-2 gap-2">
                    {SECTIONS.map(({ key, label, icon: Icon, color, bg }) => {
                      const content = f[key as keyof FeedbackEntry] as string | null;
                      if (!content) return null;
                      return (
                        <div key={key} className={`rounded p-2 ${bg}`}>
                          <p className={`text-xs font-semibold flex items-center gap-1 mb-1 ${color}`}>
                            <Icon className="h-3 w-3" /> {label}
                          </p>
                          <p className="text-xs text-foreground line-clamp-2">{content}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default TraineeDashboard;
