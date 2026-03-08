import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { motion } from "framer-motion";

const TraineeFeedback = () => (
  <PageWrapper title="Feedback" subtitle="Feedback from your coach">
    <div className="space-y-4">
      <GlassCard>
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">No feedback yet. Your coach will send feedback here.</p>
        </div>
      </GlassCard>
    </div>
  </PageWrapper>
);

export default TraineeFeedback;
