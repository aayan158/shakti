import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockTrainees } from "@/data/mockData";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";

const Trainees = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const filtered = mockTrainees.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <PageWrapper title="Trainees" subtitle="Manage your athlete roster">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search trainees..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <GlassCard hover onClick={() => navigate(`/coach/trainees/${t.id}`)}>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-heading font-bold">
                  {t.avatar}
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-foreground">{t.name}</h3>
                  <p className="text-xs text-muted-foreground">{t.program}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="stat-number text-primary">{t.progress}%</span>
                </div>
                <Progress value={t.progress} className="h-2 bg-muted [&>div]:bg-primary" />
              </div>
              <p className="text-xs text-muted-foreground mt-3">Last active: {t.lastActive}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </PageWrapper>
  );
};

export default Trainees;
