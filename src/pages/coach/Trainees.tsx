import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const Trainees = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  return (
    <PageWrapper title="Athletes" subtitle="Manage your athlete roster">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search athletes..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground" />
      </div>

      <GlassCard>
        <div className="py-12 text-center">
          <Users className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No athletes yet. Athletes will appear here once they join.</p>
        </div>
      </GlassCard>
    </PageWrapper>
  );
};

export default Trainees;
