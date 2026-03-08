import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { mockRecordings } from "@/data/mockData";
import { Play, Pause, SkipBack, SkipForward, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const Recordings = () => {
  const [selected, setSelected] = useState(mockRecordings[0]);
  const [playing, setPlaying] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = mockRecordings.filter((r) =>
    r.trainee.toLowerCase().includes(search.toLowerCase()) ||
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrapper title="Recordings" subtitle="Voice recordings and transcripts">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Filter by trainee..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="space-y-3">
          {filtered.map((r) => (
            <GlassCard key={r.id} hover onClick={() => setSelected(r)}
              className={selected.id === r.id ? "ring-1 ring-primary" : ""}>
              <p className="text-sm text-foreground font-medium">{r.title}</p>
              <p className="text-xs text-muted-foreground">{r.trainee} · {r.date}</p>
              <p className="text-xs text-muted-foreground mt-1">Duration: {r.duration}</p>
            </GlassCard>
          ))}
        </div>

        {/* Player & Transcript */}
        <div className="lg:col-span-2 space-y-5">
          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-2">{selected.title}</h3>
            <p className="text-xs text-muted-foreground mb-4">{selected.trainee} · {selected.date}</p>

            {/* Waveform placeholder */}
            <div className="h-16 bg-muted/50 rounded-lg mb-4 flex items-center justify-center">
              <div className="flex gap-1 items-end h-10">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className="w-1 bg-primary/40 rounded-full" style={{ height: `${Math.random() * 100}%` }} />
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <button className="text-muted-foreground hover:text-foreground"><SkipBack className="h-5 w-5" /></button>
              <button onClick={() => setPlaying(!playing)}
                className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 transition-colors">
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </button>
              <button className="text-muted-foreground hover:text-foreground"><SkipForward className="h-5 w-5" /></button>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-3">
              <span>0:00</span><span>{selected.duration}</span>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-3">Transcript</h3>
            {selected.hasTranscript ? (
              <div className="space-y-3">
                {[
                  { time: "0:00", text: "Let's review your form from today's session." },
                  { time: "0:15", text: "Your squat depth has improved significantly since last week." },
                  { time: "0:32", text: "Pay attention to keeping your chest up at the bottom of the movement." },
                  { time: "1:05", text: "I'd like you to work on mobility drills before your next session." },
                ].map((t) => (
                  <div key={t.time} className="flex gap-3 text-sm">
                    <span className="stat-number text-xs text-primary shrink-0 pt-0.5">{t.time}</span>
                    <p className="text-foreground">{t.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No transcript available for this recording.</p>
            )}
          </GlassCard>

          {/* Timestamps */}
          <GlassCard>
            <h3 className="font-heading font-semibold text-foreground mb-3">Key Moments</h3>
            <div className="space-y-2">
              {[
                { time: "0:15", label: "Form improvement noted" },
                { time: "0:32", label: "Correction: chest position" },
                { time: "1:05", label: "Action item: mobility drills" },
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

export default Recordings;
