import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockFeedback, mockTrainees, feedbackCategories } from "@/data/mockData";
import { Send } from "lucide-react";
import { toast } from "sonner";

const Feedback = () => {
  const [trainee, setTrainee] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!trainee || !category || !message) { toast.error("Please fill all fields"); return; }
    toast.success("Feedback sent successfully!");
    setMessage("");
  };

  return (
    <PageWrapper title="Feedback" subtitle="Send and manage athlete feedback">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Send Feedback */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Send Feedback</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Athlete</label>
              <select value={trainee} onChange={(e) => setTrainee(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg p-2.5 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="">Select athlete</option>
                {mockTrainees.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg p-2.5 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="">Select category</option>
                {feedbackCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Attach to Session (Optional)</label>
              <Input placeholder="e.g., Squat Day" className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg p-3 text-foreground text-sm placeholder:text-muted-foreground resize-none h-28 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Write your feedback..." />
            </div>
            <Button onClick={handleSend} className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground">
              <Send className="mr-2 h-4 w-4" /> Send Feedback
            </Button>
          </div>
        </GlassCard>

        {/* History */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Feedback History</h3>
          <div className="space-y-3">
            {mockFeedback.map((f) => (
              <div key={f.id} className="p-3 rounded-lg bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{f.category}</span>
                    <span className="text-xs text-muted-foreground">{f.trainee}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{f.timestamp}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-1">{f.session}</p>
                <p className="text-sm text-foreground">{f.message}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default Feedback;
