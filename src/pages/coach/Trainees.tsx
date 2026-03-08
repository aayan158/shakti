import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Search, Users, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface Athlete {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
}

const Trainees = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchAthletes = async () => {
      const { data: links } = await supabase
        .from("coach_trainees")
        .select("trainee_id")
        .eq("coach_id", user.id);

      if (!links || links.length === 0) {
        setLoading(false);
        return;
      }

      const traineeIds = links.map((l) => l.trainee_id);

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url")
        .in("id", traineeIds);

      setAthletes(profiles || []);
      setLoading(false);
    };

    fetchAthletes();
  }, [user]);

  const filtered = athletes.filter(
    (a) =>
      a.full_name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrapper title="Athletes" subtitle="Manage your athlete roster">
      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search athletes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <GlassCard>
        {loading ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">Loading athletes...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              {athletes.length === 0
                ? "No athletes yet. Athletes will appear here once they link your coach code."
                : "No athletes match your search."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((athlete) => (
              <button
                key={athlete.id}
                onClick={() => navigate(`/coach/trainees/${athlete.id}`)}
                className="w-full flex items-center gap-4 py-4 px-2 hover:bg-muted/30 transition-colors rounded-lg text-left"
              >
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  {athlete.avatar_url ? (
                    <img src={athlete.avatar_url} alt={athlete.full_name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="text-primary font-semibold text-sm">
                      {athlete.full_name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{athlete.full_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{athlete.email}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </button>
            ))}
          </div>
        )}
      </GlassCard>
    </PageWrapper>
  );
};

export default Trainees;
