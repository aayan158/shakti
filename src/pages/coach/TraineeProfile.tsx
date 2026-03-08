import { useParams, useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockTrainees, mockFeedback, mockWorkouts } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageSquare, TrendingUp, Calendar } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const TraineeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const trainee = mockTrainees.find((t) => t.id === id) || mockTrainees[0];
  const feedback = mockFeedback.filter((f) => f.trainee === trainee.name);

  return (
    <PageWrapper title={trainee.name} subtitle={trainee.program}>
      <Button variant="ghost" className="text-muted-foreground hover:text-foreground -mt-2" onClick={() => navigate("/coach/trainees")}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Trainees
      </Button>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Profile Summary */}
        <GlassCard>
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary font-heading font-bold text-2xl mx-auto mb-4">
              {trainee.avatar}
            </div>
            <h2 className="font-heading font-bold text-foreground text-lg">{trainee.name}</h2>
            <p className="text-muted-foreground text-sm mb-4">{trainee.program}</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="stat-number text-primary">{trainee.progress}%</span>
              </div>
              <Progress value={trainee.progress} className="h-2 bg-muted [&>div]:bg-primary" />
            </div>
          </div>
        </GlassCard>

        {/* Performance Cards */}
        <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
          {[
            { label: "Workouts", value: "24", icon: Calendar, sub: "This month" },
            { label: "Feedback", value: feedback.length.toString(), icon: MessageSquare, sub: "Total received" },
            { label: "Improvement", value: "+12%", icon: TrendingUp, sub: "Last 30 days" },
          ].map((s) => (
            <GlassCard key={s.label}>
              <s.icon className="h-5 w-5 text-primary mb-2" />
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="stat-number text-2xl text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Workout History */}
      <GlassCard>
        <h3 className="font-heading font-semibold text-foreground mb-4">Recent Workouts</h3>
        <div className="space-y-3">
          {mockWorkouts.map((w) => (
            <div key={w.id} className="p-3 rounded-lg bg-muted/30 flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground font-medium">{w.name}</p>
                <p className="text-xs text-muted-foreground">{w.date} · {w.duration}</p>
              </div>
              <span className="text-xs text-muted-foreground">{w.exercises.length} exercises</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Feedback History */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Feedback History</h3>
          <Button size="sm" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => navigate("/coach/feedback")}>
            Send Feedback
          </Button>
        </div>
        {feedback.length > 0 ? (
          <div className="space-y-3">
            {feedback.map((f) => (
              <div key={f.id} className="p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{f.category}</span>
                  <span className="text-xs text-muted-foreground">{f.timestamp}</span>
                </div>
                <p className="text-sm text-foreground">{f.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No feedback sent yet.</p>
        )}
      </GlassCard>

      {/* Notes */}
      <GlassCard>
        <h3 className="font-heading font-semibold text-foreground mb-3">Coach Notes</h3>
        <textarea
          className="w-full bg-muted border border-border rounded-lg p-3 text-foreground text-sm placeholder:text-muted-foreground resize-none h-24 focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="Add notes about this trainee..."
        />
      </GlassCard>
    </PageWrapper>
  );
};

export default TraineeProfile;
