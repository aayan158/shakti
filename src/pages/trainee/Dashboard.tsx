import { TrendingUp, Flame, MessageSquare, BarChart3 } from "lucide-react";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";
import { mockFeedback } from "@/data/mockData";

const TraineeDashboard = () => (
  <PageWrapper title="My Dashboard" subtitle="Track your fitness journey">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard label="Performance Score" value="82" icon={<TrendingUp className="h-5 w-5" />} trend="+6 this week" delay={0} />
      <StatCard label="Workout Streak" value="12 days" icon={<Flame className="h-5 w-5" />} trend="Personal best!" delay={0.1} />
      <StatCard label="Coach Feedback" value={mockFeedback.length} icon={<MessageSquare className="h-5 w-5" />} trend="2 new" delay={0.2} />
      <StatCard label="Exercises Logged" value="156" icon={<BarChart3 className="h-5 w-5" />} trend="+18 this week" delay={0.3} />
    </div>

    <div className="grid lg:grid-cols-2 gap-5">
      {/* Progress Chart Placeholder */}
      <GlassCard>
        <h3 className="font-heading font-semibold text-foreground mb-4">Progress Overview</h3>
        <div className="h-48 bg-muted/30 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="h-10 w-10 text-primary/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Performance chart placeholder</p>
          </div>
        </div>
      </GlassCard>

      {/* Recent Feedback Preview */}
      <GlassCard>
        <h3 className="font-heading font-semibold text-foreground mb-4">Recent Feedback</h3>
        <div className="space-y-3">
          {mockFeedback.slice(0, 3).map((f) => (
            <div key={f.id} className="p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent">{f.category}</span>
                <span className="text-xs text-muted-foreground">{f.timestamp}</span>
              </div>
              <p className="text-sm text-foreground line-clamp-2">{f.message}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  </PageWrapper>
);

export default TraineeDashboard;
