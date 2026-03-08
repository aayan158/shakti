import { useParams, useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const TraineeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <PageWrapper title="Athlete Profile" subtitle="">
      <Button variant="ghost" className="text-muted-foreground hover:text-foreground -mt-2" onClick={() => navigate("/coach/trainees")}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Athletes
      </Button>
      <GlassCard>
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">Athlete profile data will appear here.</p>
        </div>
      </GlassCard>
    </PageWrapper>
  );
};

export default TraineeProfile;
