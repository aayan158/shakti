import { useState, useCallback, useRef, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Upload, CloudUpload, AlertTriangle, RotateCcw,
  Dumbbell, Activity, Shield, Zap, Repeat2,
  Play, Pause, Square,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  analyzeVideo, loadMoveNet, drawPoseOnCanvas, startVideoReplay,
  type ExerciseType, type AnalysisResult, type ReplayController,
} from "@/lib/poseAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

const EXERCISES: { value: ExerciseType; label: string }[] = [
  { value: "squat",             label: "Squat" },
  { value: "deadlift",          label: "Deadlift" },
  { value: "bench_press",       label: "Bench Press" },
  { value: "overhead_press",    label: "Overhead Press" },
  { value: "lunges",            label: "Lunges" },
  { value: "barbell_row",       label: "Barbell Row" },
  { value: "pull_ups",          label: "Pull-Ups" },
  { value: "push_ups",          label: "Push-Ups" },
  { value: "leg_press",         label: "Leg Press" },
  { value: "romanian_deadlift", label: "Romanian Deadlift" },
  { value: "other",             label: "Other" },
];

type Stage = "idle" | "loading-model" | "analyzing" | "done" | "replaying";

// ── Small components ─────────────────────────────────────────────────────────
function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-muted" />
          <circle
            cx="32" cy="32" r="26" fill="none"
            stroke={color} strokeWidth="6"
            strokeDasharray={`${(score / 100) * 163.4} 163.4`}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground">
          {score}
        </span>
      </div>
      <span className="text-xs text-muted-foreground text-center leading-tight">{label}</span>
    </div>
  );
}

function RatingBadge({ rating }: { rating: string }) {
  const colors: Record<string, string> = {
    Poor:      "bg-destructive/20 text-destructive border-destructive/30",
    Fair:      "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    Good:      "bg-primary/20 text-primary border-primary/30",
    Excellent: "bg-success/20 text-success border-success/30",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${colors[rating] ?? "bg-muted text-foreground border-border"}`}>
      {rating}
    </span>
  );
}

const LEGEND = [
  { color: "#60a5fa", label: "Left arm" },
  { color: "#34d399", label: "Right arm" },
  { color: "#a78bfa", label: "Left leg" },
  { color: "#fb923c", label: "Right leg" },
  { color: "#e2e8f0", label: "Torso" },
  { color: "#facc15", label: "Face" },
];

// ── Main component ───────────────────────────────────────────────────────────
export default function UploadVideo() {
  const { user } = useAuth();

  // Form state
  const [exercise, setExercise]   = useState<ExerciseType | "">("");
  const [weight, setWeight]       = useState("");
  const [equipment, setEquipment] = useState("");
  const [notes, setNotes]         = useState("");
  const [file, setFile]           = useState<File | null>(null);
  const [dragOver, setDragOver]   = useState(false);

  // Analysis state
  const [stage, setStage]           = useState<Stage>("idle");
  const [progress, setProgress]     = useState(0);
  const [statusText, setStatusText] = useState("");
  const [liveReps, setLiveReps]     = useState(0);
  const [result, setResult]         = useState<AnalysisResult | null>(null);

  // Replay state
  const [replayPaused, setReplayPaused]     = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);
  const replayCtrlRef = useRef<ReplayController | null>(null);

  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  // Black canvas while loading model
  useEffect(() => {
    if (stage === "loading-model") {
      const canvas = displayCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [stage]);

  // Stop replay on unmount
  useEffect(() => {
    return () => { replayCtrlRef.current?.stop(); };
  }, []);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("video/")) { toast.error("Please upload a video file"); return; }
    setFile(f);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  // ── Analyze ────────────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!exercise) { toast.error("Please select an exercise"); return; }
    if (!file)     { toast.error("Please upload a video"); return; }

    try {
      setLiveReps(0);
      setProgress(0);
      setReplayProgress(0);

      setStage("loading-model");
      setStatusText("Loading MoveNet AI model...");
      await loadMoveNet();

      const videoURL = URL.createObjectURL(file);
      const video    = document.createElement("video");
      video.src      = videoURL;
      video.muted    = true;
      video.playsInline = true;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Could not load video"));
      });

      setStage("analyzing");
      setStatusText("Analyzing frames...");

      const analysisResult = await analyzeVideo(video, exercise as ExerciseType, {
        onProgress: (pct) => {
          setProgress(pct);
          setStatusText(`Analyzing frames... ${Math.round(pct)}%`);
        },
        onRepCount: (reps) => setLiveReps(reps),
        onFrame: (keypoints, frameCanvas) => {
          const display = displayCanvasRef.current;
          if (!display) return;
          const ctx = display.getContext("2d")!;
          ctx.drawImage(frameCanvas, 0, 0, display.width, display.height);
          drawPoseOnCanvas(ctx, keypoints, frameCanvas.width, frameCanvas.height);
        },
      });

      URL.revokeObjectURL(videoURL);

      // Save to Supabase (best-effort)
      if (user) {
        let videoPath: string | undefined;
        try {
          const ext  = file.name.split(".").pop() ?? "mp4";
          const path = `${user.id}/${Date.now()}.${ext}`;
          const { error } = await supabase.storage.from("videos").upload(path, file);
          if (!error) videoPath = path;
        } catch { /* non-fatal */ }

        try {
          await (supabase.from as (t: string) => ReturnType<typeof supabase.from>)("form_analyses").insert({
            user_id:                user.id,
            exercise,
            weight:                 weight    || null,
            equipment:              equipment || null,
            notes:                  notes     || null,
            video_path:             videoPath ?? null,
            rep_count:              analysisResult.repCount,
            form_score:             analysisResult.formScore,
            range_of_motion_rating: analysisResult.rangeOfMotionRating,
            stability_score:        analysisResult.stabilityScore,
            symmetry_score:         analysisResult.symmetryScore,
            safety_warnings:        analysisResult.safetyWarnings,
            correction_tips:        analysisResult.correctionTips,
            metrics:                analysisResult.metrics,
          });
        } catch { /* non-fatal */ }
      }

      setResult(analysisResult);
      setStage("done");
    } catch (err) {
      console.error(err);
      toast.error("Analysis failed. Please try again.");
      setStage("idle");
    }
  };

  // ── Replay ─────────────────────────────────────────────────────────────────
  const handleReplay = async () => {
    if (!file || !displayCanvasRef.current) return;
    setReplayPaused(false);
    setReplayProgress(0);
    setStage("replaying");

    try {
      const ctrl = await startVideoReplay(file, displayCanvasRef.current, {
        onEnded:      () => { setStage("done"); replayCtrlRef.current = null; },
        onPauseChange: (paused) => setReplayPaused(paused),
        onTimeUpdate:  (cur, dur) => setReplayProgress(dur > 0 ? (cur / dur) * 100 : 0),
      });
      replayCtrlRef.current = ctrl;
    } catch {
      toast.error("Could not start replay.");
      setStage("done");
    }
  };

  const handleReplayToggle = () => {
    replayCtrlRef.current?.toggle();
  };

  const handleStopReplay = () => {
    replayCtrlRef.current?.stop();
    replayCtrlRef.current = null;
    setStage("done");
  };

  // ── Re-analyze: keep file, go back to idle ─────────────────────────────────
  const handleReanalyze = () => {
    replayCtrlRef.current?.stop();
    replayCtrlRef.current = null;
    setResult(null);
    setProgress(0);
    setLiveReps(0);
    setReplayProgress(0);
    setStatusText("");
    setStage("idle");
    // Keep file + exercise so user can just hit Analyze again
  };

  // ── Full reset ─────────────────────────────────────────────────────────────
  const reset = () => {
    replayCtrlRef.current?.stop();
    replayCtrlRef.current = null;
    setFile(null); setExercise(""); setWeight(""); setEquipment(""); setNotes("");
    setProgress(0); setResult(null); setStage("idle"); setStatusText("");
    setLiveReps(0); setReplayProgress(0);
    const canvas = displayCanvasRef.current;
    if (canvas) canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
  };

  const isProcessing = stage === "loading-model" || stage === "analyzing";
  const showTwoCol   = stage !== "idle";

  return (
    <PageWrapper title="Form Analysis" subtitle="AI-powered technique feedback using MoveNet joint tracking">
      <AnimatePresence mode="wait">

        {/* ══ IDLE ══════════════════════════════════════════════════════════ */}
        {stage === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="max-w-2xl mx-auto space-y-6">

            <GlassCard>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("video-input")?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${
                  dragOver ? "border-primary bg-primary/5"
                  : file    ? "border-success bg-success/5"
                  : "border-border hover:border-primary/50"
                }`}
              >
                <input id="video-input" type="file" accept="video/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                {file ? (
                  <>
                    <CloudUpload className="h-10 w-10 text-success mx-auto mb-3" />
                    <p className="text-foreground font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(file.size / 1048576).toFixed(1)} MB</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-foreground font-medium">Drag & drop your workout video here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                  </>
                )}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Exercise *</label>
                  <Select value={exercise} onValueChange={(v) => setExercise(v as ExerciseType)}>
                    <SelectTrigger className="bg-muted border-border text-foreground">
                      <SelectValue placeholder="Select exercise..." />
                    </SelectTrigger>
                    <SelectContent>
                      {EXERCISES.map((ex) => (
                        <SelectItem key={ex.value} value={ex.value}>{ex.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Weight Used</label>
                    <Input placeholder="e.g. 135 lbs" value={weight} onChange={(e) => setWeight(e.target.value)}
                      className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Equipment</label>
                    <Input placeholder="e.g. Barbell" value={equipment} onChange={(e) => setEquipment(e.target.value)}
                      className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg p-3 text-foreground text-sm placeholder:text-muted-foreground resize-none h-20 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Any additional notes..." />
                </div>
              </div>
            </GlassCard>

            <Button onClick={handleAnalyze}
              className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground h-12">
              <Zap className="h-4 w-4 mr-2" /> Analyze Form
            </Button>

            <div className="flex gap-2 flex-wrap justify-center">
              {[{ icon: Shield, t: "MoveNet AI" }, { icon: Activity, t: "17 joint tracking" }, { icon: Dumbbell, t: "Exercise-specific" }]
                .map(({ icon: Icon, t }) => (
                  <div key={t} className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">
                    <Icon className="h-3 w-3" />{t}
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {/* ══ TWO-COLUMN ════════════════════════════════════════════════════ */}
        {showTwoCol && (
          <motion.div key="analysis" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">

            {/* ── LEFT: canvas ───────────────────────────────────────────── */}
            <div className="space-y-4">
              <GlassCard className="p-3">
                <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: "1/1" }}>
                  <canvas ref={displayCanvasRef} width={512} height={512}
                    className="w-full h-full object-contain" />

                  {/* Rep badge */}
                  <div className="absolute top-3 left-3 bg-black/70 backdrop-blur rounded-lg px-3 py-2 flex items-center gap-2">
                    <Repeat2 className="h-4 w-4 text-primary" />
                    <span className="text-white text-sm font-bold">{liveReps}</span>
                    <span className="text-muted-foreground text-xs">reps</span>
                  </div>

                  {/* Stage badge */}
                  <div className="absolute top-3 right-3">
                    {isProcessing && (
                      <span className="flex items-center gap-1.5 bg-primary/90 text-primary-foreground text-xs px-2 py-1 rounded-full">
                        <Activity className="h-3 w-3 animate-pulse" /> Analyzing
                      </span>
                    )}
                    {stage === "done" && (
                      <span className="bg-success/90 text-white text-xs px-2 py-1 rounded-full">Complete</span>
                    )}
                    {stage === "replaying" && (
                      <span className="flex items-center gap-1.5 bg-blue-500/90 text-white text-xs px-2 py-1 rounded-full">
                        {replayPaused ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        {replayPaused ? "Paused" : "Replaying"}
                      </span>
                    )}
                  </div>

                  {/* Loading model overlay */}
                  {stage === "loading-model" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                      <Zap className="h-10 w-10 text-primary animate-pulse mb-3" />
                      <p className="text-white text-sm font-medium">Loading MoveNet...</p>
                      <p className="text-muted-foreground text-xs mt-1">First run downloads and caches the model</p>
                    </div>
                  )}

                  {/* Replay controls overlay (bottom) */}
                  {stage === "replaying" && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <Progress value={replayProgress} className="h-1 bg-white/20 [&>div]:bg-primary mb-2" />
                      <div className="flex items-center gap-2">
                        <button onClick={handleReplayToggle}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white">
                          {replayPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                        </button>
                        <button onClick={handleStopReplay}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white">
                          <Square className="h-4 w-4" />
                        </button>
                        <span className="text-white/60 text-xs ml-auto">Live skeleton overlay</span>
                      </div>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Legend */}
              <GlassCard className="py-3">
                <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Joint Color Key</p>
                <div className="grid grid-cols-3 gap-x-4 gap-y-1.5">
                  {LEGEND.map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* ── RIGHT ──────────────────────────────────────────────────── */}
            <div className="space-y-4">

              {/* Processing */}
              {isProcessing && (
                <>
                  <GlassCard>
                    <div className="flex items-center gap-2 mb-3">
                      <Activity className="h-4 w-4 text-primary animate-pulse" />
                      <span className="text-sm text-foreground">{statusText}</span>
                    </div>
                    <Progress value={stage === "loading-model" ? undefined : progress}
                      className="h-2 bg-muted [&>div]:bg-primary" />
                    {stage === "loading-model" && (
                      <p className="text-xs text-muted-foreground mt-2">Downloading model weights (one-time, ~15 MB)...</p>
                    )}
                  </GlassCard>

                  <GlassCard>
                    <p className="text-xs text-muted-foreground mb-4 uppercase tracking-wide font-medium">Live Tracking</p>
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center gap-1 flex-1 py-4 bg-muted/40 rounded-xl">
                        <span className="text-4xl font-bold text-primary">{liveReps}</span>
                        <span className="text-xs text-muted-foreground">Reps Detected</span>
                      </div>
                      <div className="flex flex-col items-center gap-1 flex-1 py-4 bg-muted/40 rounded-xl">
                        <span className="text-4xl font-bold text-foreground">{Math.round(progress)}%</span>
                        <span className="text-xs text-muted-foreground">Frames Processed</span>
                      </div>
                    </div>
                  </GlassCard>
                </>
              )}

              {/* Done or Replaying: results */}
              {(stage === "done" || stage === "replaying") && result && (
                <>
                  {/* Action buttons */}
                  <GlassCard>
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                          {EXERCISES.find((e) => e.value === exercise)?.label}{weight ? ` · ${weight}` : ""}
                        </p>
                        <p className="text-foreground font-semibold">
                          {result.repCount > 0 ? `${result.repCount} reps detected` : "Reps not counted"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {stage === "done" && (
                        <Button size="sm" onClick={handleReplay}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                          <Play className="h-3.5 w-3.5" /> Replay
                        </Button>
                      )}
                      {stage === "replaying" && (
                        <Button size="sm" variant="outline" onClick={handleStopReplay}
                          className="border-border text-muted-foreground hover:text-foreground gap-1.5">
                          <Square className="h-3.5 w-3.5" /> Stop Replay
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={handleReanalyze}
                        className="border-border text-muted-foreground hover:text-foreground gap-1.5">
                        <Zap className="h-3.5 w-3.5" /> Re-analyze
                      </Button>
                      <Button size="sm" variant="ghost" onClick={reset}
                        className="text-muted-foreground hover:text-foreground gap-1.5 ml-auto">
                        <RotateCcw className="h-3.5 w-3.5" /> New
                      </Button>
                    </div>
                  </GlassCard>

                  {/* Scores */}
                  <GlassCard>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-4">Performance Scores</p>
                    <div className="flex justify-around flex-wrap gap-4 mb-4">
                      <ScoreRing score={result.formScore}      label="Form Score" color="#a78bfa" />
                      <ScoreRing score={result.stabilityScore} label="Stability"  color="#34d399" />
                      <ScoreRing score={result.symmetryScore}  label="Symmetry"   color="#60a5fa" />
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-border">
                      <span className="text-xs text-muted-foreground">Range of Motion</span>
                      <RatingBadge rating={result.rangeOfMotionRating} />
                    </div>
                  </GlassCard>

                  {/* Safety warnings */}
                  {result.safetyWarnings.length > 0 && (
                    <GlassCard className="border border-destructive/30">
                      <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <p className="text-xs text-destructive uppercase tracking-wide font-semibold">Safety Warnings</p>
                      </div>
                      <ul className="space-y-2">
                        {result.safetyWarnings.map((w, i) => (
                          <li key={i} className="text-sm text-foreground flex gap-2">
                            <span className="text-destructive mt-0.5 shrink-0">•</span>{w}
                          </li>
                        ))}
                      </ul>
                    </GlassCard>
                  )}

                  {/* Coaching feedback */}
                  <GlassCard>
                    <div className="flex items-center gap-2 mb-3">
                      <Dumbbell className="h-4 w-4 text-primary" />
                      <p className="text-xs text-primary uppercase tracking-wide font-semibold">Coaching Feedback</p>
                    </div>
                    <ul className="space-y-2.5">
                      {result.correctionTips.map((tip, i) => (
                        <li key={i} className="text-sm text-foreground flex gap-2">
                          <span className="text-primary mt-0.5 shrink-0">→</span>{tip}
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
