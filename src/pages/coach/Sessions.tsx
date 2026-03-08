import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Clock, Users, Plus, X, Check, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Session {
  id: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  notes: string | null;
  trainee_id: string;
  traineeName?: string;
}

interface Athlete {
  id: string;
  full_name: string;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

const CoachSessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    trainee_id: "",
    title: "",
    scheduled_at: "",
    duration_minutes: 60,
    notes: "",
  });

  const fetchSessions = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("sessions")
      .select("*")
      .eq("coach_id", user.id)
      .order("scheduled_at", { ascending: true });

    if (!data) { setLoading(false); return; }

    // Fetch trainee names
    const ids = [...new Set(data.map((s) => s.trainee_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", ids);

    const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
    setSessions(data.map((s) => ({ ...s, traineeName: nameMap[s.trainee_id] || "Unknown" })));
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
    fetchSessions();
  }, [user]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.trainee_id) return;

    const { error } = await supabase.from("sessions").insert({
      coach_id: user.id,
      trainee_id: form.trainee_id,
      title: form.title,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      duration_minutes: form.duration_minutes,
      notes: form.notes || null,
      status: "scheduled",
    });

    if (error) {
      toast.error("Failed to schedule session.");
    } else {
      toast.success("Session scheduled!");
      setShowForm(false);
      setForm({ trainee_id: "", title: "", scheduled_at: "", duration_minutes: 60, notes: "" });
      fetchSessions();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("sessions").update({ status }).eq("id", id);
    if (error) { toast.error("Failed to update."); return; }
    toast.success(`Session marked as ${status}.`);
    fetchSessions();
  };

  const deleteSession = async (id: string) => {
    await supabase.from("sessions").delete().eq("id", id);
    fetchSessions();
  };

  const todaySessions = sessions.filter((s) => {
    const d = new Date(s.scheduled_at);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const weekSessions = sessions.filter((s) => {
    const d = new Date(s.scheduled_at);
    const now = new Date();
    const weekEnd = new Date(now); weekEnd.setDate(now.getDate() + 7);
    return d >= now && d <= weekEnd;
  });

  const pending = sessions.filter((s) => s.status === "pending");

  return (
    <PageWrapper title="Sessions" subtitle="Schedule and manage training sessions">
      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        {[
          { label: "Today's Sessions", value: todaySessions.length, icon: Calendar },
          { label: "This Week", value: weekSessions.length, icon: Clock },
          { label: "Active Athletes", value: athletes.length, icon: Users },
        ].map((s) => (
          <GlassCard key={s.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="stat-number text-xl text-foreground">{s.value}</p>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Pending requests banner */}
      {pending.length > 0 && (
        <GlassCard className="mb-6 border border-warning/30 bg-warning/5">
          <h3 className="font-semibold text-warning text-sm mb-3">
            {pending.length} Pending Session Request{pending.length > 1 ? "s" : ""}
          </h3>
          <div className="space-y-3">
            {pending.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="text-sm font-medium text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.traineeName} · {new Date(s.scheduled_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground h-8 px-3"
                    onClick={() => updateStatus(s.id, "scheduled")}>
                    <Check className="h-3 w-3 mr-1" /> Confirm
                  </Button>
                  <Button size="sm" variant="outline" className="border-border h-8 px-3"
                    onClick={() => updateStatus(s.id, "cancelled")}>
                    <X className="h-3 w-3 mr-1" /> Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Schedule form */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-heading font-semibold text-foreground">All Sessions</h2>
        <Button
          className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
          {showForm ? "Cancel" : "Schedule Session"}
        </Button>
      </div>

      {showForm && (
        <GlassCard className="mb-6 border border-primary/20">
          <h3 className="font-heading font-semibold text-foreground mb-4">New Session</h3>
          <form onSubmit={handleSchedule} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Athlete</label>
                <select
                  value={form.trainee_id}
                  onChange={(e) => setForm({ ...form, trainee_id: e.target.value })}
                  required
                  className="w-full h-10 px-3 rounded-md bg-muted border border-border text-foreground text-sm"
                >
                  <option value="">Select athlete...</option>
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>{a.full_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Session Title</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Squat Focus Session"
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Date & Time</label>
                <Input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Duration (minutes)</label>
                <Input
                  type="number"
                  value={form.duration_minutes}
                  onChange={(e) => setForm({ ...form, duration_minutes: parseInt(e.target.value) })}
                  min={15}
                  max={240}
                  className="bg-muted border-border text-foreground"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Notes (optional)</label>
              <Input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Session notes..."
                className="bg-muted border-border text-foreground"
              />
            </div>
            <Button type="submit" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground">
              Schedule Session
            </Button>
          </form>
        </GlassCard>
      )}

      {/* Sessions list */}
      <GlassCard>
        {loading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No sessions yet. Schedule one above or wait for athlete requests.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {sessions.map((s) => (
              <div key={s.id} className="py-4 flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-semibold text-foreground">{s.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[s.status] || "bg-muted text-muted-foreground border-border"}`}>
                      {s.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {s.traineeName} · {new Date(s.scheduled_at).toLocaleString()} · {s.duration_minutes} min
                  </p>
                  {s.notes && <p className="text-xs text-muted-foreground mt-1 italic">{s.notes}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  {s.status === "scheduled" && (
                    <Button size="sm" variant="outline" className="border-border h-8 px-3 text-xs"
                      onClick={() => updateStatus(s.id, "completed")}>
                      Complete
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                    onClick={() => deleteSession(s.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </PageWrapper>
  );
};

export default CoachSessions;
