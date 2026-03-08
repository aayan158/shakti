import { useEffect, useState } from "react";
import { Users, Calendar, MessageSquare, TrendingUp, Zap, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import StatCard from "@/components/StatCard";
import GlassCard from "@/components/GlassCard";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const CoachDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [athleteCount, setAthleteCount] = useState(0);
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [activeSessionCount, setActiveSessionCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      const [{ count: athletes }, { count: feedback }, { count: sessions }] = await Promise.all([
        supabase.from("coach_trainees").select("*", { count: "exact", head: true }).eq("coach_id", user.id),
        supabase.from("feedback").select("*", { count: "exact", head: true }).eq("coach_id", user.id),
        supabase.from("sessions").select("*", { count: "exact", head: true }).eq("coach_id", user.id).eq("status", "scheduled"),
      ]);

      setAthleteCount(athletes ?? 0);
      setFeedbackCount(feedback ?? 0);
      setActiveSessionCount(sessions ?? 0);
    };

    fetchStats();
  }, [user]);

  return (
    <PageWrapper title="Coach Dashboard" subtitle="Welcome back, Coach">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Athletes" value={athleteCount} icon={<Users className="h-5 w-5" />} trend="" delay={0} />
        <StatCard label="Active Sessions" value={activeSessionCount} icon={<Calendar className="h-5 w-5" />} trend="" delay={0.1} />
        <StatCard label="Feedback Sent" value={feedbackCount} icon={<MessageSquare className="h-5 w-5" />} trend="" delay={0.2} />
        <StatCard label="Avg. Progress" value="--" icon={<TrendingUp className="h-5 w-5" />} trend="" delay={0.3} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <motion.div className="lg:col-span-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <GlassCard>
            <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Recent Activity
            </h2>
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">No activity yet. Add athletes to get started.</p>
            </div>
          </GlassCard>
        </motion.div>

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
