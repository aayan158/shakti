import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Dumbbell } from "lucide-react";

const Workouts = () => (
  <PageWrapper title="Workouts" subtitle="Your training history">
    <GlassCard>
      <div className="py-12 text-center">
        <Dumbbell className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No workouts logged yet. Start training!</p>
      </div>
    </GlassCard>
  </PageWrapper>
);

export default Workouts;
