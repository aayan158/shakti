import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockWorkouts } from "@/data/mockData";
import { Calendar, Clock, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const Workouts = () => {
  const [selected, setSelected] = useState<typeof mockWorkouts[0] | null>(null);

  return (
    <PageWrapper title="Workouts" subtitle="Your training history">
      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground mb-4" onClick={() => setSelected(null)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Workouts
            </Button>
            <GlassCard>
              <h2 className="font-heading font-bold text-foreground text-xl mb-1">{selected.name}</h2>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {selected.date}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {selected.duration}</span>
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-3">Exercises</h3>
              <div className="space-y-2 mb-6">
                {selected.exercises.map((e, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/30 flex items-center gap-3">
                    <span className="stat-number text-xs text-primary w-6">{i + 1}</span>
                    <span className="text-sm text-foreground">{e}</span>
                  </div>
                ))}
              </div>
              {selected.notes && (
                <div>
                  <h3 className="font-heading font-semibold text-foreground mb-2">Notes</h3>
                  <p className="text-sm text-muted-foreground">{selected.notes}</p>
                </div>
              )}
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="space-y-3">
            {mockWorkouts.map((w, i) => (
              <motion.div key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <GlassCard hover onClick={() => setSelected(w)}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-heading font-semibold text-foreground">{w.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{w.date}</span>
                        <span>{w.duration}</span>
                        <span>{w.exercises.length} exercises</span>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default Workouts;
