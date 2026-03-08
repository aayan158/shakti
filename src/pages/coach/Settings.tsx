import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Bell, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const CoachSettings = () => {
  const { user } = useAuth();

  return (
    <PageWrapper title="Settings" subtitle="Manage your account preferences">
      <div className="max-w-2xl space-y-6">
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
            <Button className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => toast.success("Profile updated!")}>
              Save Changes
            </Button>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Notifications
          </h3>
          <div className="space-y-3">
            {["New trainee signup", "Session completed", "Video uploaded", "Feedback response"].map((n) => (
              <label key={n} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm text-foreground">{n}</span>
                <input type="checkbox" defaultChecked className="accent-primary" />
              </label>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> Security
          </h3>
          <Button variant="outline" className="btn-text border-border text-foreground hover:bg-muted" onClick={() => toast.info("Password reset email sent!")}>
            Change Password
          </Button>
        </GlassCard>
      </div>
    </PageWrapper>
  );
};

export default CoachSettings;
