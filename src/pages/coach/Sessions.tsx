import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Calendar, Clock, Users } from "lucide-react";

const Sessions = () => (
  <PageWrapper title="Sessions" subtitle="Track training sessions">
    <div className="grid sm:grid-cols-3 gap-5 mb-2">
      {[
        { label: "Today's Sessions", value: "0", icon: Calendar },
        { label: "This Week", value: "0", icon: Clock },
        { label: "Active Athletes", value: "0", icon: Users },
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
      <div className="py-8 text-center">
        <p className="text-sm text-muted-foreground">No sessions yet.</p>
      </div>
    </GlassCard>
  </PageWrapper>
);

export default Sessions;
