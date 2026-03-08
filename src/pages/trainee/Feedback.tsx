import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockFeedback } from "@/data/mockData";
import { motion } from "framer-motion";

const categoryColors: Record<string, string> = {
  Technique: "bg-primary/10 text-primary",
  Motivation: "bg-success/10 text-success",
  Correction: "bg-warning/10 text-warning",
  Praise: "bg-accent/10 text-accent",
};

const TraineeFeedback = () => (
  <PageWrapper title="Feedback" subtitle="Feedback from your coach">
    <div className="space-y-4">
      {mockFeedback.map((f, i) => (
        <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
          <GlassCard>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${categoryColors[f.category] || "bg-muted text-muted-foreground"}`}>
                  {f.category}
                </span>
                <span className="text-sm text-foreground font-medium">{f.session}</span>
              </div>
              <span className="text-xs text-muted-foreground">{f.timestamp}</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">{f.message}</p>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  </PageWrapper>
);

export default TraineeFeedback;
