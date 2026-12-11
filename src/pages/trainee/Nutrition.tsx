import { useEffect, useState, useCallback } from "react";
import PageWrapper from "@/components/PageWrapper";
import GlassCard from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Apple, Plus, Trash2, Flame, Beef, Wheat, Droplets } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface NutritionLog {
  id: string;
  meal_name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  notes: string | null;
  logged_at: string;
}

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const today = () => new Date().toISOString().split("T")[0];

const TraineeNutrition = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<NutritionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [notes, setNotes] = useState("");

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("nutrition_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false });
    setLogs((data as NutritionLog[]) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleAdd = async () => {
    if (!user || !mealName.trim() || !calories) return;
    setSaving(true);
    const { error } = await supabase.from("nutrition_logs").insert({
      user_id: user.id,
      meal_name: mealName.trim(),
      calories: parseInt(calories) || 0,
      protein_g: parseFloat(protein) || 0,
      carbs_g: parseFloat(carbs) || 0,
      fat_g: parseFloat(fat) || 0,
      notes: notes.trim() || null,
    });
    setSaving(false);
    if (error) { toast.error("Failed to save meal."); return; }
    toast.success("Meal logged!");
    setMealName(""); setCalories(""); setProtein(""); setCarbs(""); setFat(""); setNotes("");
    setShowForm(false);
    fetchLogs();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("nutrition_logs").delete().eq("id", id);
    setLogs((prev) => prev.filter((l) => l.id !== id));
    toast.success("Entry removed.");
  };

  // Today's totals
  const todayLogs = logs.filter((l) => l.logged_at.startsWith(today()));
  const totals = todayLogs.reduce(
    (acc, l) => ({
      calories: acc.calories + l.calories,
      protein: acc.protein + l.protein_g,
      carbs: acc.carbs + l.carbs_g,
      fat: acc.fat + l.fat_g,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  // Group logs by date
  const grouped: Record<string, NutritionLog[]> = {};
  for (const log of logs) {
    const date = log.logged_at.split("T")[0];
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(log);
  }

  return (
    <PageWrapper title="Nutrition" subtitle="Track your daily meals and macros">
      {/* Today's summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Calories", value: `${totals.calories}`, unit: "kcal", icon: Flame, color: "text-orange-400", bg: "bg-orange-500/10" },
          { label: "Protein", value: `${totals.protein.toFixed(1)}`, unit: "g", icon: Beef, color: "text-red-400", bg: "bg-red-500/10" },
          { label: "Carbs", value: `${totals.carbs.toFixed(1)}`, unit: "g", icon: Wheat, color: "text-yellow-400", bg: "bg-yellow-500/10" },
          { label: "Fat", value: `${totals.fat.toFixed(1)}`, unit: "g", icon: Droplets, color: "text-blue-400", bg: "bg-blue-500/10" },
        ].map(({ label, value, unit, icon: Icon, color, bg }) => (
          <GlassCard key={label} className="p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${bg}`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{label} today</p>
              <p className="text-lg font-bold text-foreground">
                {value}<span className="text-xs text-muted-foreground ml-1">{unit}</span>
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Add meal button */}
      <div className="flex justify-end mb-4">
        <Button onClick={() => setShowForm(!showForm)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Log Meal
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <GlassCard className="p-5 mb-6">
          <h3 className="font-semibold text-foreground mb-4">Log a Meal</h3>
          <div className="space-y-3">
            <Input
              placeholder="Meal name (e.g. Chicken & Rice)"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Calories (kcal)</label>
                <Input type="number" placeholder="0" value={calories} onChange={(e) => setCalories(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Protein (g)</label>
                <Input type="number" placeholder="0" value={protein} onChange={(e) => setProtein(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Carbs (g)</label>
                <Input type="number" placeholder="0" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Fat (g)</label>
                <Input type="number" placeholder="0" value={fat} onChange={(e) => setFat(e.target.value)} />
              </div>
            </div>
            <Input
              placeholder="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleAdd} disabled={saving || !mealName.trim() || !calories} size="sm">
                {saving ? "Saving..." : "Save Meal"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Logs */}
      {loading ? (
        <p className="text-center text-muted-foreground py-12">Loading...</p>
      ) : logs.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <Apple className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No meals logged yet. Start tracking your nutrition.</p>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, dayLogs]) => {
            const dayTotals = dayLogs.reduce(
              (acc, l) => ({ cal: acc.cal + l.calories, pro: acc.pro + l.protein_g }),
              { cal: 0, pro: 0 }
            );
            return (
              <div key={date}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {fmt(date + "T00:00:00")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {dayTotals.cal} kcal · {dayTotals.pro.toFixed(0)}g protein
                  </p>
                </div>
                <div className="space-y-2">
                  {dayLogs.map((log) => (
                    <GlassCard key={log.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm truncate">{log.meal_name}</p>
                          <div className="flex flex-wrap gap-3 mt-1">
                            <span className="text-xs text-orange-400 font-semibold">{log.calories} kcal</span>
                            {log.protein_g > 0 && <span className="text-xs text-muted-foreground">P: {log.protein_g}g</span>}
                            {log.carbs_g > 0 && <span className="text-xs text-muted-foreground">C: {log.carbs_g}g</span>}
                            {log.fat_g > 0 && <span className="text-xs text-muted-foreground">F: {log.fat_g}g</span>}
                          </div>
                          {log.notes && <p className="text-xs text-muted-foreground mt-1">{log.notes}</p>}
                        </div>
                        <button
                          onClick={() => handleDelete(log.id)}
                          className="text-muted-foreground/40 hover:text-destructive transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageWrapper>
  );
};

export default TraineeNutrition;
