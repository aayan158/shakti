import { useState, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Bell, Shield, Copy, Check, Hash } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function generateCoachCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const CoachSettings = () => {
  const { user } = useAuth();
  const [coachCode, setCoachCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loadingCode, setLoadingCode] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchOrCreateCode = async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("coach_code")
        .eq("id", user.id)
        .single();

      if (profile?.coach_code) {
        setCoachCode(profile.coach_code);
        setLoadingCode(false);
        return;
      }

      // No code yet — generate one
      let code = "";
      let unique = false;
      while (!unique) {
        code = generateCoachCode();
        const { data: existing } = await supabase
          .from("profiles")
          .select("id")
          .eq("coach_code", code)
          .maybeSingle();
        if (!existing) unique = true;
      }

      await supabase
        .from("profiles")
        .update({ coach_code: code })
        .eq("id", user.id);

      setCoachCode(code);
      setLoadingCode(false);
    };

    fetchOrCreateCode();
  }, [user]);

  const handleCopy = () => {
    if (!coachCode) return;
    navigator.clipboard.writeText(coachCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <PageWrapper title="Settings" subtitle="Manage your account preferences">
      <div className="max-w-2xl space-y-6">

        {/* Coach Code */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-1 flex items-center gap-2">
            <Hash className="h-4 w-4 text-primary" /> Your Coach Code
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Share this code with athletes so they can register under you.
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 px-4 py-3 rounded-lg bg-primary/10 border border-primary/30 font-mono text-xl font-bold tracking-widest text-primary text-center">
              {loadingCode ? "Generating..." : coachCode}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="border-border text-foreground hover:bg-muted shrink-0"
              onClick={handleCopy}
              disabled={loadingCode}
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          {copied && <p className="text-xs text-green-500 mt-2">Copied to clipboard!</p>}
        </GlassCard>

        {/* Profile */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-primary" /> Profile
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Full Name</label>
              <Input defaultValue={user?.name} className="bg-muted border-border text-foreground" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Email</label>
              <Input defaultValue={user?.email} className="bg-muted border-border text-foreground" />
            </div>
            <Button
              className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => toast.success("Profile updated!")}
            >
              Save Changes
            </Button>
          </div>
        </GlassCard>

        {/* Notifications */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Notifications
          </h3>
          <div className="space-y-3">
            {["New athlete signup", "Session completed", "Video uploaded", "Feedback response"].map((n) => (
              <label key={n} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm text-foreground">{n}</span>
                <input type="checkbox" defaultChecked className="accent-primary" />
              </label>
            ))}
          </div>
        </GlassCard>

        {/* Security */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> Security
          </h3>
          <Button
            variant="outline"
            className="btn-text border-border text-foreground hover:bg-muted"
            onClick={() => toast.info("Password reset email sent!")}
          >
            Change Password
          </Button>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default CoachSettings;
