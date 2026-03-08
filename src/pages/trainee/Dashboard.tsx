import { useEffect, useState } from "react";
import { TrendingUp, MessageSquare, Weight, Activity, Brain, Apple, Star, Trophy } from "lucide-react";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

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

interface TrackerLog {
  id: string;
  type: "weight" | "pr";
  exercise: string | null;
  value: number;
  unit: string;
  reps: number | null;
  logged_at: string;
}

const SECTIONS = [
  { key: "form_feedback", label: "Form", icon: Activity, color: "text-primary", bg: "bg-primary/10" },
  { key: "mental_feedback", label: "Mental", icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10" },
  { key: "nutrition_feedback", label: "Nutrition", icon: Apple, color: "text-green-400", bg: "bg-green-500/10" },
  { key: "overall_thoughts", label: "Overall", icon: Star, color: "text-warning", bg: "bg-warning/10" },
] as const;

// Palette for multi-line PR chart
const LINE_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#a78bfa", "#f97316"];

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const TraineeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [recentFeedback, setRecentFeedback] = useState<FeedbackEntry[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [currentWeight, setCurrentWeight] = useState<{ value: number; unit: string } | null>(null);
  const [prCount, setPrCount] = useState(0);

  // Chart data
  const [weightChartData, setWeightChartData] = useState<{ date: string; weight: number }[]>([]);
  const [prChartData, setPrChartData] = useState<Record<string, string | number>[]>([]);
  const [prExercises, setPrExercises] = useState<string[]>([]);
  const [selectedPrExercise, setSelectedPrExercise] = useState<string>("");

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const [{ data: feedbackData }, { data: trackerData }] = await Promise.all([
        supabase.from("feedback").select("*").eq("trainee_id", user.id).order("created_at", { ascending: false }),
        supabase.from("tracker_logs").select("*").eq("user_id", user.id).order("logged_at", { ascending: true }),
      ]);

      // Feedback
      if (feedbackData) {
        setFeedbackCount(feedbackData.length);
        const recent = feedbackData.slice(0, 2);
        const ids = [...new Set(recent.map((f) => f.coach_id))];
        if (ids.length > 0) {
          const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
          const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
          setRecentFeedback(recent.map((f) => ({ ...f, coachName: nameMap[f.coach_id] || "Coach" })));
        }
      }
      setLoadingFeedback(false);

      // Tracker
      if (trackerData) {
        const logs = trackerData as TrackerLog[];

        // Weight
        const weightLogs = logs.filter((l) => l.type === "weight");
        if (weightLogs.length > 0) {
          const latest = weightLogs[weightLogs.length - 1];
          setCurrentWeight({ value: latest.value, unit: latest.unit });
          setWeightChartData(weightLogs.map((l) => ({ date: fmt(l.logged_at), weight: l.value })));
        }

        // PRs
        const prLogs = logs.filter((l) => l.type === "pr");
        const exercises = [...new Set(prLogs.map((l) => l.exercise ?? "Other"))];
        setPrCount(exercises.length);
        setPrExercises(exercises);
        if (exercises.length > 0) setSelectedPrExercise(exercises[0]);

        // Build chart: one line per exercise, x-axis = date, y = best value per date
        const allDates = [...new Set(prLogs.map((l) => fmt(l.logged_at)))];
        const rows = allDates.map((date) => {
          const row: Record<string, string | number> = { date };
          exercises.forEach((ex) => {
            const entry = prLogs.find((l) => fmt(l.logged_at) === date && (l.exercise ?? "Other") === ex);
            if (entry) row[ex] = entry.value;
          });
          return row;
        });
        setPrChartData(rows);
      }
    };

    fetchData();
  }, [user]);

  // Filter PR chart to selected exercise for cleaner single-line view
  const filteredPrData = prChartData
    .filter((row) => selectedPrExercise in row)
    .map((row) => ({ date: row.date, value: row[selectedPrExercise] }));

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-popover border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-muted-foreground mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold text-foreground">{p.name ? `${p.name}: ` : ""}{p.value} {p.name ? "" : (currentWeight?.unit ?? "lbs")}</p>
        ))}
      </div>
    );
  };

  return (
    <PageWrapper title="My Dashboard" subtitle="Track your fitness journey">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Current Weight" value={currentWeight ? `${currentWeight.value} ${currentWeight.unit}` : "—"} icon={<Weight className="h-5 w-5" />} trend="" delay={0} />
        <StatCard label="Exercises Tracked" value={prCount} icon={<Trophy className="h-5 w-5" />} trend="" delay={0.1} />
        <StatCard label="Coach Feedback" value={feedbackCount} icon={<MessageSquare className="h-5 w-5" />} trend="" delay={0.2} />
        <StatCard label="Avg. Progress" value="—" icon={<TrendingUp className="h-5 w-5" />} trend="" delay={0.3} />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Weight trend */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground flex items-center gap-2">
              <Weight className="h-4 w-4 text-accent" /> Weight Trend
            </h3>
            <button onClick={() => navigate("/trainee/tracker")} className="text-xs text-accent hover:underline">Log →</button>
          </div>
          {weightChartData.length < 2 ? (
            <div className="h-44 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">Log at least 2 weight entries to see a trend.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={176}>
              <LineChart data={weightChartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="weight" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--accent))" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </GlassCard>

        {/* PR trend */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" /> PR Progress
            </h3>
            {prExercises.length > 1 && (
              <select
                value={selectedPrExercise}
                onChange={(e) => setSelectedPrExercise(e.target.value)}
                className="text-xs rounded-md border border-border bg-muted px-2 py-1 text-foreground"
              >
                {prExercises.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
              </select>
            )}
          </div>
          {filteredPrData.length < 2 ? (
            <div className="h-44 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">
                {prExercises.length === 0
                  ? "Log PRs in the Tracker to see progress."
                  : "Log at least 2 entries for this exercise to see a trend."}
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={176}>
              <LineChart data={filteredPrData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="value" name={selectedPrExercise} stroke={LINE_COLORS[prExercises.indexOf(selectedPrExercise) % LINE_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
          {prExercises.length > 0 && (
            <button onClick={() => navigate("/trainee/tracker")} className="text-xs text-primary hover:underline mt-2 block">View all PRs →</button>
          )}
        </GlassCard>
      </div>

      {/* Recent Feedback */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Recent Feedback</h3>
          <button onClick={() => navigate("/trainee/feedback")} className="text-xs text-accent hover:underline">View all →</button>
        </div>
        {loadingFeedback ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Loading...</p>
        ) : recentFeedback.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No feedback yet. Your coach will send feedback here.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {recentFeedback.map((f) => (
              <div key={f.id} className="border border-border rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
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
    </PageWrapper>
  );
};

export default TraineeDashboard;
