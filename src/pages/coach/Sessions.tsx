import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Calendar, Clock, Users } from "lucide-react";

const sessions = [
  { id: "1", trainee: "Sarah Miller", type: "Strength Training", date: "Today, 10:00 AM", duration: "60 min", status: "Completed" },
  { id: "2", trainee: "James Chen", type: "HIIT Session", date: "Today, 2:00 PM", duration: "45 min", status: "Upcoming" },
  { id: "3", trainee: "Maya Patel", type: "Powerlifting", date: "Yesterday", duration: "75 min", status: "Completed" },
  { id: "4", trainee: "David Kim", type: "Functional Fitness", date: "Yesterday", duration: "50 min", status: "Completed" },
  { id: "5", trainee: "Emily Ross", type: "Bodybuilding", date: "2 days ago", duration: "65 min", status: "Completed" },
];

const Sessions = () => (
  <PageWrapper title="Sessions" subtitle="Track training sessions">
    <div className="grid sm:grid-cols-3 gap-5 mb-2">
      {[
        { label: "Today's Sessions", value: "2", icon: Calendar },
        { label: "This Week", value: "8", icon: Clock },
        { label: "Active Trainees", value: "6", icon: Users },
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

    <GlassCard>
      <div className="space-y-3">
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                {s.trainee.split(" ").map(n => n[0]).join("")}
              </div>
              <div>
                <p className="text-sm text-foreground font-medium">{s.trainee}</p>
                <p className="text-xs text-muted-foreground">{s.type} · {s.duration}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{s.date}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                s.status === "Completed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
              }`}>
                {s.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  </PageWrapper>
);

export default Sessions;
