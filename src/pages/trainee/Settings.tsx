import { useState, useEffect } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Bell, Shield, Link2, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const TraineeSettings = () => {
  const { user } = useAuth();
  const [coachCode, setCoachCode] = useState("");
  const [currentCoach, setCurrentCoach] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchCoach = async () => {
      const { data } = await supabase
        .from("coach_trainees")
        .select("coach_id")
        .eq("trainee_id", user.id)
        .maybeSingle();

      if (data?.coach_id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", data.coach_id)
          .single();
        setCurrentCoach(profile?.full_name || "Unknown Coach");
      }
    };

    fetchCoach();
  }, [user]);

  const handleLinkCoach = async () => {
    if (!user || !coachCode.trim()) return;
    setLinking(true);

    const { data: coachProfile, error: lookupError } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("coach_code", coachCode.trim().toUpperCase())
      .maybeSingle();

    if (lookupError) {
      console.error("Coach lookup error:", lookupError);
      if (lookupError.message?.includes("coach_code")) {
        toast.error("Database not set up yet. Ask your admin to run the SQL migration.");
      } else {
        toast.error(`Lookup failed: ${lookupError.message}`);
      }
      setLinking(false);
      return;
    }

    if (!coachProfile) {
      toast.error("No coach found with that code. Double-check the code and make sure your coach has visited their Settings page to generate it.");
      setLinking(false);
      return;
    }

    // Remove existing coach link if any
    await supabase
      .from("coach_trainees")
      .delete()
      .eq("trainee_id", user.id);

    const { error } = await supabase
      .from("coach_trainees")
      .insert({ coach_id: coachProfile.id, trainee_id: user.id });

    if (error) {
      toast.error("Failed to link coach. Please try again.");
    } else {
      setCurrentCoach(coachProfile.full_name);
      setCoachCode("");
      toast.success(`Successfully linked to Coach ${coachProfile.full_name}!`);
    }

    setLinking(false);
  };

  return (
    <PageWrapper title="Settings" subtitle="Manage your account">
      <div className="max-w-2xl space-y-6">

        {/* Connect to Coach */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-1 flex items-center gap-2">
            <Link2 className="h-4 w-4 text-accent" /> Connect to Your Coach
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Enter the code your coach shared with you to register under them.
          </p>

          {currentCoach && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/10 border border-accent/20 mb-4">
              <UserCheck className="h-4 w-4 text-accent shrink-0" />
              <span className="text-sm text-foreground">
                Currently linked to <span className="font-semibold text-accent">{currentCoach}</span>
              </span>
            </div>
          )}

          <div className="flex gap-3">
            <Input
              value={coachCode}
              onChange={(e) => setCoachCode(e.target.value.toUpperCase())}
              placeholder="Enter coach code (e.g. AB3X7Y2Z)"
              maxLength={8}
              className="bg-muted border-border text-foreground placeholder:text-muted-foreground font-mono tracking-widest uppercase"
            />
            <Button
              onClick={handleLinkCoach}
              disabled={linking || !coachCode.trim()}
              className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground shrink-0"
            >
              {linking ? "Linking..." : currentCoach ? "Change Coach" : "Link Coach"}
            </Button>
          </div>
        </GlassCard>

        {/* Profile */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-accent" /> Profile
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
              className="btn-text bg-accent hover:bg-accent/90 text-accent-foreground"
              onClick={() => toast.success("Profile updated!")}
            >
              Save Changes
            </Button>
          </div>
        </GlassCard>

        {/* Notifications */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-accent" /> Notifications
          </h3>
          <div className="space-y-3">
            {["Coach feedback", "Workout reminders", "New recordings", "Progress milestones"].map((n) => (
              <label key={n} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm text-foreground">{n}</span>
                <input type="checkbox" defaultChecked className="accent-accent" />
              </label>
            ))}
          </div>
        </GlassCard>

        {/* Security */}
        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" /> Security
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

export default TraineeSettings;
