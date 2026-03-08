import { useState, useCallback } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { exerciseOptions } from "@/data/mockData";
import { Upload, CheckCircle, CloudUpload } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

const UploadVideo = () => {
  const [exercise, setExercise] = useState("");
  const [weight, setWeight] = useState("");
  const [equipment, setEquipment] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("video/")) { toast.error("Please upload a video file"); return; }
    setFile(f);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleSubmit = () => {
    if (!exercise) { toast.error("Please select an exercise"); return; }
    if (!file) { toast.error("Please upload a video"); return; }
    setUploading(true);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      if (p >= 100) { p = 100; clearInterval(interval); setTimeout(() => { setUploading(false); setSubmitted(true); }, 500); }
      setProgress(Math.min(p, 100));
    }, 200);
  };

  const reset = () => {
    setFile(null); setExercise(""); setWeight(""); setEquipment(""); setNotes(""); setProgress(0); setSubmitted(false);
  };

  return (
    <PageWrapper title="Upload Video" subtitle="Submit your form for coach review">
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg mx-auto">
            <GlassCard className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
              <h2 className="font-heading font-bold text-foreground text-2xl mb-2">Upload Complete!</h2>
              <p className="text-muted-foreground mb-6">Your video has been submitted for review. Your coach will provide feedback soon.</p>
              <Button onClick={reset} className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground">
                Upload Another
              </Button>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
            {/* Upload Area */}
            <GlassCard>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${
                  dragOver ? "border-primary bg-primary/5" : file ? "border-success bg-success/5" : "border-border hover:border-primary/50"
                }`}
                onClick={() => document.getElementById("video-input")?.click()}
              >
                <input id="video-input" type="file" accept="video/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                {file ? (
                  <>
                    <CloudUpload className="h-10 w-10 text-success mx-auto mb-3" />
                    <p className="text-foreground font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(file.size / (1024 * 1024)).toFixed(1)} MB</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-foreground font-medium">Drag & drop your video here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                  </>
                )}
              </div>
            </GlassCard>

            {/* Form */}
            <GlassCard>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Exercise *</label>
                  <select value={exercise} onChange={(e) => setExercise(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg p-2.5 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="">Select exercise</option>
                    {exerciseOptions.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Weight Used</label>
                    <Input placeholder="e.g., 135 lbs" value={weight} onChange={(e) => setWeight(e.target.value)}
                      className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Equipment</label>
                    <Input placeholder="e.g., Barbell" value={equipment} onChange={(e) => setEquipment(e.target.value)}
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

            {/* Upload Progress */}
            {uploading && (
              <GlassCard>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground">Uploading...</span>
                    <span className="stat-number text-primary">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2 bg-muted [&>div]:bg-primary" />
                </div>
              </GlassCard>
            )}

            <Button onClick={handleSubmit} disabled={uploading}
              className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground h-12 disabled:opacity-50">
              {uploading ? "Uploading..." : "Submit for Review"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default UploadVideo;
