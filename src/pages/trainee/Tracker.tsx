import { useEffect, useState, useCallback } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Weight, Trophy, Plus, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TrackerLog {
  id: string;
  type: "weight" | "pr";
  exercise: string | null;
  value: number;
  unit: string;
  reps: number | null;
  notes: string | null;
  logged_at: string;
}

const COMMON_EXERCISES = [
  "Squat", "Bench Press", "Deadlift", "Overhead Press",
  "Barbell Row", "Pull-Up", "Dip", "Romanian Deadlift",
  "Front Squat", "Incline Bench", "Leg Press", "Hip Thrust",
];

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const TraineeTracker = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<"weight" | "pr">("weight");
  const [logs, setLogs] = useState<TrackerLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  // Weight form
  const [weightVal, setWeightVal] = useState("");
  const [weightUnit, setWeightUnit] = useState<"lbs" | "kg">("lbs");
  const [weightNotes, setWeightNotes] = useState("");

  // PR form
  const [prExercise, setPrExercise] = useState("");
  const [customExercise, setCustomExercise] = useState("");
  const [prVal, setPrVal] = useState("");
  const [prUnit, setPrUnit] = useState<"lbs" | "kg">("lbs");
  const [prReps, setPrReps] = useState("1");
  const [prNotes, setPrNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("tracker_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false });
    setLogs((data as TrackerLog[]) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const weightLogs = logs.filter((l) => l.type === "weight");
  const prLogs = logs.filter((l) => l.type === "pr");

  // Group PRs by exercise
  const prByExercise = prLogs.reduce<Record<string, TrackerLog[]>>((acc, l) => {
    const key = l.exercise ?? "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(l);
    return acc;
  }, {});

  const latestWeight = weightLogs[0];

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !weightVal) return;
    setSaving(true);
    const { error } = await supabase.from("tracker_logs").insert({
      user_id: user.id,
      type: "weight",
      value: parseFloat(weightVal),
      unit: weightUnit,
      notes: weightNotes || null,
    });
    setSaving(false);
    if (error) { toast.error("Failed to save weight."); return; }
    toast.success("Weight logged!");
    setWeightVal(""); setWeightNotes(""); setShowForm(false);
    fetchLogs();
  };

  const handleLogPR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !prVal) return;
    const exercise = prExercise === "__custom__" ? customExercise : prExercise;
    if (!exercise) { toast.error("Please select or enter an exercise."); return; }
    setSaving(true);
    const { error } = await supabase.from("tracker_logs").insert({
      user_id: user.id,
      type: "pr",
      exercise,
      value: parseFloat(prVal),
      unit: prUnit,
      reps: parseInt(prReps) || 1,
      notes: prNotes || null,
    });
    setSaving(false);
    if (error) { toast.error("Failed to save PR."); return; }
    toast.success("PR logged!");
    setPrVal(""); setPrNotes(""); setPrReps("1"); setPrExercise(""); setCustomExercise(""); setShowForm(false);
    fetchLogs();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("tracker_logs").delete().eq("id", id);
    if (error) { toast.error("Failed to delete entry."); return; }
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <PageWrapper title="Tracker" subtitle="Log your weight and personal records">

      {/* Summary cards */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
              <Weight className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Current Weight</p>
              <p className="text-xl font-bold text-foreground">
                {latestWeight ? `${latestWeight.value} ${latestWeight.unit}` : "—"}
              </p>
              {latestWeight && (
                <p className="text-xs text-muted-foreground">{fmt(latestWeight.logged_at)}</p>
              )}
            </div>
          </div>
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Trophy className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Exercises Tracked</p>
              <p className="text-xl font-bold text-foreground">{Object.keys(prByExercise).length}</p>
              <p className="text-xs text-muted-foreground">{prLogs.length} total PR entries</p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Tabs + Add button */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex gap-2">
          {(["weight", "pr"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setShowForm(false); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                tab === t
                  ? "bg-accent/10 border-accent/30 text-accent"
                  : "bg-muted border-border text-muted-foreground hover:border-accent/30"
              }`}
            >
              {t === "weight" ? "Weight" : "Personal Records"}
            </button>
          ))}
        </div>
        <Button
          className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-4 w-4 mr-2" />
          {tab === "weight" ? "Log Weight" : "Log PR"}
        </Button>
      </div>

      {/* Weight form */}
      {showForm && tab === "weight" && (
        <GlassCard className="mb-5 border border-accent/20">
          <h3 className="font-heading font-semibold text-foreground mb-4">Log Weight</h3>
          <form onSubmit={handleLogWeight} className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-muted-foreground mb-1 block">Weight</label>
                <Input
                  type="number"
                  step="0.1"
                  value={weightVal}
                  onChange={(e) => setWeightVal(e.target.value)}
                  placeholder="e.g. 185"
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Unit</label>
                <select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as "lbs" | "kg")}
                  className="h-10 rounded-md border border-border bg-muted px-3 text-sm text-foreground"
                >
                  <option value="lbs">lbs</option>
                  <option value="kg">kg</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Notes (optional)</label>
              <Input
                value={weightNotes}
                onChange={(e) => setWeightNotes(e.target.value)}
                placeholder="e.g. Morning, fasted"
                className="bg-muted border-border text-foreground"
              />
            </div>
            <Button type="submit" disabled={saving} className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground">
              {saving ? "Saving..." : "Save"}
            </Button>
          </form>
        </GlassCard>
      )}

      {/* PR form */}
      {showForm && tab === "pr" && (
        <GlassCard className="mb-5 border border-primary/20">
          <h3 className="font-heading font-semibold text-foreground mb-4">Log Personal Record</h3>
          <form onSubmit={handleLogPR} className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Exercise</label>
              <select
                value={prExercise}
                onChange={(e) => setPrExercise(e.target.value)}
                required
                className="w-full h-10 rounded-md border border-border bg-muted px-3 text-sm text-foreground"
              >
                <option value="">Select exercise...</option>
                {COMMON_EXERCISES.map((ex) => (
                  <option key={ex} value={ex}>{ex}</option>
                ))}
                <option value="__custom__">Other (enter below)</option>
              </select>
            </div>
            {prExercise === "__custom__" && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Custom Exercise Name</label>
                <Input
                  value={customExercise}
                  onChange={(e) => setCustomExercise(e.target.value)}
                  placeholder="e.g. Bulgarian Split Squat"
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="text-xs text-muted-foreground mb-1 block">Weight</label>
                <Input
                  type="number"
                  step="0.5"
                  value={prVal}
                  onChange={(e) => setPrVal(e.target.value)}
                  placeholder="e.g. 225"
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Unit</label>
                <select
                  value={prUnit}
                  onChange={(e) => setPrUnit(e.target.value as "lbs" | "kg")}
                  className="w-full h-10 rounded-md border border-border bg-muted px-3 text-sm text-foreground"
                >
                  <option value="lbs">lbs</option>
                  <option value="kg">kg</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Reps</label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={prReps}
                  onChange={(e) => setPrReps(e.target.value)}
                  className="bg-muted border-border text-foreground"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Notes (optional)</label>
              <Input
                value={prNotes}
                onChange={(e) => setPrNotes(e.target.value)}
                placeholder="e.g. Paused at bottom, competition attempt"
                className="bg-muted border-border text-foreground"
              />
            </div>
            <Button type="submit" disabled={saving} className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground">
              {saving ? "Saving..." : "Save PR"}
            </Button>
          </form>
        </GlassCard>
      )}

      {/* Weight log list */}
      {tab === "weight" && (
        loading ? (
          <GlassCard><div className="py-10 text-center text-sm text-muted-foreground">Loading...</div></GlassCard>
        ) : weightLogs.length === 0 ? (
          <GlassCard>
            <div className="py-12 text-center">
              <Weight className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No weight entries yet. Log your first one above.</p>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="p-0 overflow-hidden">
            <div className="divide-y divide-border">
              {weightLogs.map((l, i) => {
                const prev = weightLogs[i + 1];
                const diff = prev ? l.value - prev.value : null;
                return (
                  <div key={l.id} className="flex items-center gap-4 px-4 py-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <Weight className="h-4 w-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{l.value} {l.unit}</span>
                        {diff !== null && (
                          <span className={`text-xs font-medium ${diff > 0 ? "text-red-400" : diff < 0 ? "text-green-400" : "text-muted-foreground"}`}>
                            {diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)}
                          </span>
                        )}
                        {i === 0 && <span className="text-xs px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">Latest</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{fmt(l.logged_at)}{l.notes ? ` · ${l.notes}` : ""}</p>
                    </div>
                    <button onClick={() => handleDelete(l.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )
      )}

      {/* PR list grouped by exercise */}
      {tab === "pr" && (
        loading ? (
          <GlassCard><div className="py-10 text-center text-sm text-muted-foreground">Loading...</div></GlassCard>
        ) : prLogs.length === 0 ? (
          <GlassCard>
            <div className="py-12 text-center">
              <Trophy className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No PRs logged yet. Record your first lift above.</p>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {Object.entries(prByExercise).map(([exercise, entries]) => {
              const best = entries.reduce((a, b) => a.value > b.value ? a : b);
              const expanded = expandedExercise === exercise;
              return (
                <GlassCard key={exercise} className="p-0 overflow-hidden">
                  <button
                    className="w-full flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors text-left"
                    onClick={() => setExpandedExercise(expanded ? null : exercise)}
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Trophy className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{exercise}</p>
                      <p className="text-xs text-muted-foreground">
                        Best: <span className="text-primary font-bold">{best.value} {best.unit} × {best.reps} rep{best.reps !== 1 ? "s" : ""}</span>
                        {" · "}{entries.length} entr{entries.length !== 1 ? "ies" : "y"}
                      </p>
                    </div>
                    {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                  </button>

                  {expanded && (
                    <div className="border-t border-border divide-y divide-border">
                      {entries.map((l, i) => (
                        <div key={l.id} className="flex items-center gap-3 px-4 py-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-foreground">{l.value} {l.unit} × {l.reps} rep{l.reps !== 1 ? "s" : ""}</span>
                              {i === 0 && <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">PR</span>}
                            </div>
                            <p className="text-xs text-muted-foreground">{fmt(l.logged_at)}{l.notes ? ` · ${l.notes}` : ""}</p>
                          </div>
                          <button onClick={() => handleDelete(l.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        )
      )}
    </PageWrapper>
  );
};

export default TraineeTracker;
