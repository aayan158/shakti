import { Users, Calendar, MessageSquare, TrendingUp, Zap, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";
import { mockActivities } from "@/data/mockData";
import { motion } from "framer-motion";

const CoachDashboard = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper title="Coach Dashboard" subtitle="Welcome back, Coach">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Athletes" value={6} icon={<Users className="h-5 w-5" />} trend="+2 this month" delay={0} />
        <StatCard label="Active Sessions" value={12} icon={<Calendar className="h-5 w-5" />} trend="3 today" delay={0.1} />
        <StatCard label="Feedback Sent" value={28} icon={<MessageSquare className="h-5 w-5" />} trend="+5 this week" delay={0.2} />
        <StatCard label="Avg. Progress" value="76%" icon={<TrendingUp className="h-5 w-5" />} trend="+4% vs last month" delay={0.3} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent Activity */}
        <motion.div className="lg:col-span-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <GlassCard>
            <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Recent Activity
            </h2>
            <div className="space-y-3">
              {mockActivities.map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{a.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <GlassCard>
            <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-accent" /> Quick Actions
            </h2>
            <div className="space-y-3">
              <Button className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => navigate("/coach/trainees")}>
                View Athletes
              </Button>
              <Button className="w-full btn-text bg-muted hover:bg-muted/80 text-foreground" onClick={() => navigate("/coach/feedback")}>
                Send Feedback
              </Button>
              <Button className="w-full btn-text bg-muted hover:bg-muted/80 text-foreground" onClick={() => navigate("/coach/recordings")}>
                Recordings
              </Button>
              <Button className="w-full btn-text bg-muted hover:bg-muted/80 text-foreground" onClick={() => navigate("/coach/sessions")}>
                Sessions
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default CoachDashboard;
