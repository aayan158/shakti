import { Outlet, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard, Dumbbell, Upload, MessageSquare, Mic, Bot, Settings, LogOut, Menu, TrendingUp, Apple,
} from "lucide-react";
import ShaktiLogo from "@/components/ShaktiLogo";
import { useState } from "react";

const navItems = [
  { title: "Dashboard", path: "/trainee", icon: LayoutDashboard },
  { title: "Workouts", path: "/trainee/workouts", icon: Dumbbell },
  { title: "Tracker", path: "/trainee/tracker", icon: TrendingUp },
  { title: "Upload Video", path: "/trainee/upload", icon: Upload },
  { title: "Feedback", path: "/trainee/feedback", icon: MessageSquare },
  { title: "Recordings", path: "/trainee/recordings", icon: Mic },
  { title: "Nutrition", path: "/trainee/nutrition", icon: Apple },
  { title: "AI Coach", path: "/trainee/ai-coach", icon: Bot },
  { title: "Settings", path: "/trainee/settings", icon: Settings },
];

const TraineeLayout = () => {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><span className="text-muted-foreground">Loading...</span></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "trainee") return <Navigate to="/coach" replace />;

  const handleLogout = async () => { await logout(); navigate("/"); };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className={`${sidebarOpen ? "w-64" : "w-16"} transition-all duration-300 border-r border-border bg-sidebar flex flex-col fixed h-full z-40`}>
        <div className="p-4 flex items-center gap-3 border-b border-border h-16">
          <ShaktiLogo size={28} />
          {sidebarOpen && <span className="font-heading font-bold text-foreground">Shakti</span>}
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  active ? "bg-accent/10 text-accent font-medium" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}>
                <item.icon className="h-5 w-5 shrink-0" />
                {sidebarOpen && <span>{item.title}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
            <LogOut className="h-5 w-5 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>
      <div className={`flex-1 ${sidebarOpen ? "ml-64" : "ml-16"} transition-all duration-300`}>
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/80 backdrop-blur-xl sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-muted-foreground hover:text-foreground">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
              {user?.name?.charAt(0) || "T"}
            </div>
            <span className="text-sm text-foreground font-medium">{user?.name || "Athlete"}</span>
          </div>
        </header>
        <main className="min-h-[calc(100vh-4rem)]"><Outlet /></main>
      </div>
    </div>
  );
};

export default TraineeLayout;
