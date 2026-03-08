import { useState } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";
import { toast } from "sonner";

const Feedback = () => {
  const [athlete, setAthlete] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!athlete || !category || !message) { toast.error("Please fill all fields"); return; }
    toast.success("Feedback sent successfully!");
    setMessage("");
  };

  return (
    <PageWrapper title="Feedback" subtitle="Send and manage athlete feedback">
      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Send Feedback</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Athlete</label>
              <Input placeholder="Enter athlete name" value={athlete} onChange={(e) => setAthlete(e.target.value)}
                className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-muted border border-border rounded-lg p-2.5 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="">Select category</option>
                {["Technique", "Motivation", "Correction", "Praise"].map((c) => <option key={c} value={c}>{c}</option>)}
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

        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4">Feedback History</h3>
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No feedback sent yet.</p>
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default Feedback;
