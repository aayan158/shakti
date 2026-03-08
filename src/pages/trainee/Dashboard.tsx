import { TrendingUp, Flame, MessageSquare, BarChart3 } from "lucide-react";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";

const TraineeDashboard = () => (
  <PageWrapper title="My Dashboard" subtitle="Track your fitness journey">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard label="Performance Score" value="--" icon={<TrendingUp className="h-5 w-5" />} trend="" delay={0} />
      <StatCard label="Workout Streak" value="0" icon={<Flame className="h-5 w-5" />} trend="" delay={0.1} />
      <StatCard label="Coach Feedback" value={0} icon={<MessageSquare className="h-5 w-5" />} trend="" delay={0.2} />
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
        <div className="h-48 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">No feedback yet.</p>
        </div>
      </GlassCard>
    </div>
  </PageWrapper>
);

export default TraineeDashboard;
