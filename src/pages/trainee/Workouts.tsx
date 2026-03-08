import { useEffect, useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dumbbell, Plus, X, Calendar, Clock } from "lucide-react";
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
  coach_id: string;
  coachName?: string;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-accent/10 text-accent border-accent/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

const Workouts = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [coachName, setCoachName] = useState<string | null>(null);

  const [form, setForm] = useState({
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
      .eq("trainee_id", user.id)
      .order("scheduled_at", { ascending: true });

    if (!data) { setLoading(false); return; }

    const ids = [...new Set(data.map((s) => s.coach_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", ids);

    const nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
    setSessions(data.map((s) => ({ ...s, coachName: nameMap[s.coach_id] || "Coach" })));
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;

    const fetchCoach = async () => {
      const { data } = await supabase
        .from("coach_trainees")
        .select("coach_id")
        .eq("trainee_id", user.id)
        .maybeSingle();

      if (data?.coach_id) {
        setCoachId(data.coach_id);
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", data.coach_id)
          .single();
        setCoachName(profile?.full_name || "Coach");
      }
    };

    fetchCoach();
    fetchSessions();
  }, [user]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !coachId) return;

    const { error } = await supabase.from("sessions").insert({
      coach_id: coachId,
      trainee_id: user.id,
      title: form.title,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      duration_minutes: form.duration_minutes,
      notes: form.notes || null,
      status: "pending",
    });

    if (error) {
      console.error("Session request error:", error);
      toast.error(error.message || "Failed to send request.");
    } else {
      toast.success("Session request sent to your coach!");
      setShowForm(false);
      setForm({ title: "", scheduled_at: "", duration_minutes: 60, notes: "" });
      fetchSessions();
    }
  };

  const upcoming = sessions.filter((s) => s.status === "scheduled" && new Date(s.scheduled_at) >= new Date());
  const past = sessions.filter((s) => s.status === "completed" || new Date(s.scheduled_at) < new Date());

  return (
    <PageWrapper title="Sessions" subtitle="Your training sessions with your coach">
      {/* Stats */}
      <div className="grid sm:grid-cols-2 gap-5 mb-6">
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Upcoming Sessions</p>
              <p className="stat-number text-xl text-foreground">{upcoming.length}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Sessions</p>
              <p className="stat-number text-xl text-foreground">{sessions.length}</p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Request button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-heading font-semibold text-foreground">My Sessions</h2>
        {coachId ? (
          <Button
            className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
            {showForm ? "Cancel" : "Request Session"}
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">Link a coach in Settings to request sessions.</p>
        )}
      </div>

      {/* Request form */}
      {showForm && coachId && (
        <GlassCard className="mb-6 border border-accent/20">
          <h3 className="font-heading font-semibold text-foreground mb-1">Request a Session</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Sending request to <span className="text-accent font-medium">{coachName}</span>
          </p>
          <form onSubmit={handleRequest} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Session Title</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Technique Review"
                  required
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Preferred Date & Time</label>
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
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Notes (optional)</label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="What do you want to work on?"
                  className="bg-muted border-border text-foreground"
                />
              </div>
            </div>
            <Button type="submit" className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground">
              Send Request
            </Button>
          </form>
        </GlassCard>
      )}

      {/* Sessions list */}
      <GlassCard>
        {loading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="py-12 text-center">
            <Dumbbell className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No sessions yet.{" "}
              {coachId ? "Request one from your coach above!" : "Link a coach in Settings first."}
            </p>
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
                    {s.coachName} · {new Date(s.scheduled_at).toLocaleString()} · {s.duration_minutes} min
                  </p>
                  {s.notes && <p className="text-xs text-muted-foreground mt-1 italic">{s.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </PageWrapper>
  );
};

export default Workouts;
