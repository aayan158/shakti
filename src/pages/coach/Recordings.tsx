import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Mic } from "lucide-react";

const Recordings = () => (
  <PageWrapper title="Recordings" subtitle="Voice recordings and transcripts">
    <GlassCard>
      <div className="py-12 text-center">
        <Mic className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No recordings yet.</p>
      </div>
    </GlassCard>
  </PageWrapper>
);

export default Recordings;
