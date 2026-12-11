import { useEffect, useState, useCallback } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Video, Upload, CloudUpload, Loader2, FileText,
  ChevronDown, ChevronUp, Clock, Plus, X, Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { analyzeSessionVideo, parseStoredTranscript } from "@/lib/sessionAnalysis";
import { toast } from "sonner";

interface Recording {
  id: string;
  title: string;
  created_at: string;
  duration: string | null;
  has_transcript: boolean;
  transcript: string | null;
  file_path: string | null;
}

const TraineeRecordings = () => {
  const { user } = useAuth();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Record<string, "notes" | "transcript">>({});
  const [showUpload, setShowUpload] = useState(false);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");

  const fetchRecordings = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("recordings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setRecordings(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecordings();
  }, [user]);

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
      // Step 1: Upload video to Supabase Storage
      setProcessingStep("Uploading video...");
      const ext = file.name.split(".").pop() ?? "mp4";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("videos").upload(path, file);
      if (uploadError) throw new Error("Failed to upload video to storage.");

      // Step 2: Transcribe with Deepgram, then summarize + grade with Featherless AI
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

      // Step 3: Save to Supabase recordings table
      setProcessingStep("Saving recording...");
      const { error: dbError } = await supabase.from("recordings").insert({
        user_id: user.id,
        title: title || file.name,
        file_path: path,
        transcript: transcript,
        has_transcript: !!transcript,
      });

      if (dbError) throw new Error("Failed to save recording.");

      toast.success("Recording saved" + (transcript ? " with AI notes!" : "!"));
      setFile(null);
      setTitle("");
      setShowUpload(false);
      fetchRecordings();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast.error(message);
    } finally {
      setProcessing(false);
      setProcessingStep("");
    }
  };

  return (
    <PageWrapper title="Recordings" subtitle="Your training videos with AI-generated notes">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-muted-foreground">{recordings.length} recording{recordings.length !== 1 ? "s" : ""}</p>
        <Button
          className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={() => setShowUpload(!showUpload)}
        >
          {showUpload ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
          {showUpload ? "Cancel" : "Upload Recording"}
        </Button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <GlassCard className="mb-6 border border-accent/20">
          <h3 className="font-heading font-semibold text-foreground mb-4">Upload Training Video</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById("rec-video-input")?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                dragOver ? "border-accent bg-accent/5" : file ? "border-green-500 bg-green-500/5" : "border-border hover:border-accent/50"
              }`}
            >
              <input id="rec-video-input" type="file" accept="video/*" className="hidden"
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
                placeholder="e.g. Squat Session — March 8"
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            {processing && (
              <div className="flex items-center gap-2 text-sm text-accent">
                <Loader2 className="h-4 w-4 animate-spin" />
                {processingStep}
              </div>
            )}

            <Button
              type="submit"
              disabled={!file || processing}
              className="w-full btn-text bg-accent hover:bg-accent/90 text-accent-foreground disabled:opacity-50"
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
      ) : recordings.length === 0 ? (
        <GlassCard>
          <div className="py-12 text-center">
            <Video className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No recordings yet. Upload your first training video above.</p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {recordings.map((r) => (
            <GlassCard key={r.id} className="p-0 overflow-hidden">
              <button
                className="w-full flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors text-left"
                onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                  <Video className="h-5 w-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    {r.has_transcript && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20 flex items-center gap-1">
                        <FileText className="h-3 w-3" /> AI Notes
                      </span>
                    )}
                  </div>
                </div>
                {expandedId === r.id
                  ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                  : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(r); }}
                  className="text-muted-foreground/40 hover:text-destructive transition-colors shrink-0 ml-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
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
                                ? "bg-accent/20 text-accent"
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
                                  ? "bg-accent/20 text-accent"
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

export default TraineeRecordings;
