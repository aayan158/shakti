import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockRecordings } from "@/data/mockData";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";

const TraineeRecordings = () => {
  const [selected, setSelected] = useState(mockRecordings[0]);
  const [playing, setPlaying] = useState(false);

  return (
    <PageWrapper title="Recordings" subtitle="Coach voice recordings for you">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          {mockRecordings.map((r) => (
            <GlassCard key={r.id} hover onClick={() => setSelected(r)}
              className={selected.id === r.id ? "ring-1 ring-accent" : ""}>
              <p className="text-sm text-foreground font-medium">{r.title}</p>
              <p className="text-xs text-muted-foreground">{r.date} · {r.duration}</p>
            </GlassCard>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-2">{selected.title}</h3>
            <p className="text-xs text-muted-foreground mb-4">{selected.date}</p>
            <div className="h-16 bg-muted/50 rounded-lg mb-4 flex items-center justify-center">
              <div className="flex gap-1 items-end h-10">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className="w-1 bg-accent/40 rounded-full" style={{ height: `${Math.random() * 100}%` }} />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button className="text-muted-foreground hover:text-foreground"><SkipBack className="h-5 w-5" /></button>
              <button onClick={() => setPlaying(!playing)}
                className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-accent-foreground hover:bg-accent/90 transition-colors">
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </button>
              <button className="text-muted-foreground hover:text-foreground"><SkipForward className="h-5 w-5" /></button>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-3">Transcript</h3>
            {selected.hasTranscript ? (
              <div className="space-y-3">
                {[
                  { time: "0:00", text: "Great work on today's session." },
                  { time: "0:12", text: "Your form on the squat has improved a lot." },
                  { time: "0:28", text: "Focus on keeping tension in your core throughout." },
                ].map((t) => (
                  <div key={t.time} className="flex gap-3 text-sm">
                    <span className="stat-number text-xs text-accent shrink-0 pt-0.5">{t.time}</span>
                    <p className="text-foreground">{t.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No transcript available.</p>
            )}
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-3">Key Moments</h3>
            <div className="space-y-2">
              {[
                { time: "0:12", label: "Form improvement noted" },
                { time: "0:28", label: "Core tension reminder" },
              ].map((m) => (
                <button key={m.time} className="w-full flex items-center gap-3 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-left">
                  <span className="stat-number text-xs text-accent">{m.time}</span>
                  <span className="text-sm text-foreground">{m.label}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </PageWrapper>
  );
};

export default TraineeRecordings;
