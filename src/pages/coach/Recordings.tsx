import { useEffect, useState, useCallback } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Video, FileText, Clock, ChevronDown, ChevronUp,
  Users, Upload, CloudUpload, Loader2, Plus, X, Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { analyzeSessionVideo, parseStoredTranscript } from "@/lib/sessionAnalysis";
import { toast } from "sonner";

interface Recording {
  id: string;
  title: string;
  created_at: string;
  has_transcript: boolean;
  transcript: string | null;
  file_path: string | null;
  user_id: string;
  athleteName?: string;
  isOwn?: boolean;
}

const CoachRecordings = () => {
  const { user } = useAuth();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Record<string, "notes" | "transcript">>({});
  const [filterAthlete, setFilterAthlete] = useState("all");
  const [athletes, setAthletes] = useState<{ id: string; full_name: string }[]>([]);
  const [showUpload, setShowUpload] = useState(false);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [forAthleteId, setForAthleteId] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");

  const fetchAll = useCallback(async () => {
    if (!user) return;

    const { data: links } = await supabase
      .from("coach_trainees")
      .select("trainee_id")
      .eq("coach_id", user.id);

    const traineeIds = links?.map((l) => l.trainee_id) ?? [];

    // Get athlete profiles
    let nameMap: Record<string, string> = {};
    if (traineeIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", traineeIds);
      setAthletes(profiles || []);
      nameMap = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
    }

    // Get coach's own recordings + athlete recordings
    const ownQuery = supabase
      .from("recordings")
      .select("*")
      .eq("user_id", user.id);

    const athleteQuery = traineeIds.length > 0
      ? supabase.from("recordings").select("*").in("user_id", traineeIds)
      : Promise.resolve({ data: [] });

    const [{ data: ownRecs }, { data: athleteRecs }] = await Promise.all([ownQuery, athleteQuery]);

    const own = (ownRecs || []).map((r) => ({
      ...r,
      athleteName: r.for_athlete_id
        ? `For: ${nameMap[r.for_athlete_id] || "Unknown"}`
        : "You (Coach)",
      isOwn: true,
    }));
    const athlete = (athleteRecs || []).map((r) => ({ ...r, athleteName: nameMap[r.user_id] || "Unknown" }));

    const all = [...own, ...athlete].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    setRecordings(all);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("video/")) { toast.error("Please upload a video file."); return; }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleDelete = async (r: Recording) => {
    if (!r.isOwn) { toast.error("You can only delete your own recordings."); return; }
    if (!confirm(`Delete "${r.title}"? This cannot be undone.`)) return;
    if (r.file_path) {
      await supabase.storage.from("videos").remove([r.file_path]);
    }
    const { error } = await supabase.from("recordings").delete().eq("id", r.id);
    if (error) { toast.error("Failed to delete recording."); return; }
    toast.success("Recording deleted.");
    setRecordings((prev) => prev.filter((rec) => rec.id !== r.id));
    if (expandedId === r.id) setExpandedId(null);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setProcessing(true);
    try {
      setProcessingStep("Uploading video...");
      const ext = file.name.split(".").pop() ?? "mp4";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("videos").upload(path, file);
      if (uploadError) throw new Error("Failed to upload video to storage.");

      setProcessingStep("Transcribing audio with Deepgram...");
      let transcript: string | null = null;
      try {
        setProcessingStep("Analyzing session with AI...");
        const result = await analyzeSessionVideo(file, title || file.name);
        transcript = result.stored;
      } catch (err) {
        console.error("[SessionAnalysis] Failed:", err);
        toast.warning(`Video saved but AI notes failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      setProcessingStep("Saving recording...");
      const { error: dbError } = await supabase.from("recordings").insert({
        user_id: user.id,
        title: title || file.name,
        file_path: path,
        transcript,
        has_transcript: !!transcript,
        for_athlete_id: forAthleteId || null,
      });

      if (dbError) throw new Error("Failed to save recording.");

      toast.success("Recording saved" + (transcript ? " with AI notes!" : "!"));
      setFile(null);
      setTitle("");
      setForAthleteId("");
      setShowUpload(false);
      fetchAll();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setProcessing(false);
      setProcessingStep("");
    }
  };

  const filterOptions = [
    { id: "all", label: "All" },
    { id: "own", label: "My Uploads" },
    ...athletes.map((a) => ({ id: a.id, label: a.full_name })),
  ];

  const filtered = recordings.filter((r) => {
    if (filterAthlete === "all") return true;
    if (filterAthlete === "own") return r.isOwn;
    return r.user_id === filterAthlete;
  });

  return (
    <PageWrapper title="Recordings" subtitle="Coaching videos and athlete recordings">

      {/* Top bar */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Filter:
          </span>
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setFilterAthlete(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filterAthlete === opt.id
                  ? "bg-primary/10 border-primary/30 text-primary"
                  : "bg-muted border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <Button
          className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground"
          onClick={() => setShowUpload(!showUpload)}
        >
          {showUpload ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
          {showUpload ? "Cancel" : "Upload Recording"}
        </Button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <GlassCard className="mb-6 border border-primary/20">
          <h3 className="font-heading font-semibold text-foreground mb-4">Upload Recording</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById("coach-rec-input")?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                dragOver ? "border-primary bg-primary/5" : file ? "border-green-500 bg-green-500/5" : "border-border hover:border-primary/50"
              }`}
            >
              <input id="coach-rec-input" type="file" accept="video/*" className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              {file ? (
                <>
                  <CloudUpload className="h-8 w-8 text-green-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{(file.size / 1048576).toFixed(1)} MB</p>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-foreground font-medium">Drag & drop or click to upload</p>
                  <p className="text-xs text-muted-foreground mt-1">MP4, MOV, AVI supported</p>
                </>
              )}
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Coaching Session — Mar 8"
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            {athletes.length > 0 && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">For Athlete (optional)</label>
                <select
                  value={forAthleteId}
                  onChange={(e) => setForAthleteId(e.target.value)}
                  className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground"
                >
                  <option value="">— My own recording —</option>
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>{a.full_name}</option>
                  ))}
                </select>
              </div>
            )}

            {processing && (
              <div className="flex items-center gap-2 text-sm text-primary">
                <Loader2 className="h-4 w-4 animate-spin" />
                {processingStep}
              </div>
            )}

            <Button
              type="submit"
              disabled={!file || processing}
              className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
            >
              {processing ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</>
              ) : (
                <><Upload className="h-4 w-4 mr-2" /> Upload & Generate Notes</>
              )}
            </Button>
          </form>
        </GlassCard>
      )}

      {/* Recordings list */}
      {loading ? (
        <GlassCard>
          <div className="py-12 text-center text-sm text-muted-foreground">Loading recordings...</div>
        </GlassCard>
      ) : filtered.length === 0 ? (
        <GlassCard>
          <div className="py-12 text-center">
            <Video className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              {recordings.length === 0 ? "No recordings yet." : "No recordings match this filter."}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <GlassCard key={r.id} className="p-0 overflow-hidden">
              <button
                className="w-full flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors text-left"
                onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${r.isOwn ? "bg-primary/10" : "bg-muted"}`}>
                  <Video className={`h-5 w-5 ${r.isOwn ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <span className={`text-xs font-medium ${r.isOwn ? "text-primary" : "text-muted-foreground"}`}>
                      {r.athleteName}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    {r.has_transcript && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                        <FileText className="h-3 w-3" /> AI Notes
                      </span>
                    )}
                  </div>
                </div>
                {expandedId === r.id
                  ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                  : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                {r.isOwn && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(r); }}
                    className="text-muted-foreground/40 hover:text-destructive transition-colors shrink-0 ml-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </button>

              {expandedId === r.id && (
                <div className="px-4 pb-4 border-t border-border">
                  {r.has_transcript && r.transcript ? (() => {
                    const { notes, rawTranscript } = parseStoredTranscript(r.transcript);
                    const tab = activeTab[r.id] ?? "notes";
                    return (
                      <div className="mt-4">
                        {/* Tab bar */}
                        <div className="flex items-center gap-1 mb-4">
                          <button
                            onClick={() => setActiveTab((prev) => ({ ...prev, [r.id]: "notes" }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              tab === "notes"
                                ? "bg-primary/20 text-primary"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <FileText className="h-3 w-3 inline mr-1.5" />AI Notes
                          </button>
                          {rawTranscript && (
                            <button
                              onClick={() => setActiveTab((prev) => ({ ...prev, [r.id]: "transcript" }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                tab === "transcript"
                                  ? "bg-primary/20 text-primary"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              Transcript
                            </button>
                          )}
                          <span className="text-xs text-muted-foreground ml-auto">Powered by Opennote</span>
                        </div>

                        {tab === "notes" && (
                          <div className="bg-muted/40 rounded-lg p-4 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                            {notes}
                          </div>
                        )}
                        {tab === "transcript" && rawTranscript && (
                          <div className="bg-muted/20 rounded-lg p-4 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                            {rawTranscript}
                          </div>
                        )}
                      </div>
                    );
                  })() : (
                    <div className="mt-4 p-3 rounded-lg bg-muted/30 text-center">
                      <p className="text-xs text-muted-foreground">No AI notes available for this recording.</p>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </PageWrapper>
  );
};

export default CoachRecordings;
