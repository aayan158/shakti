import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";

import CoachLayout from "./components/layout/CoachLayout";
import CoachDashboard from "./pages/coach/Dashboard";
import Trainees from "./pages/coach/Trainees";
import TraineeProfile from "./pages/coach/TraineeProfile";
import CoachSessions from "./pages/coach/Sessions";
import CoachFeedback from "./pages/coach/Feedback";
import CoachRecordings from "./pages/coach/Recordings";
import AIAssistant from "./pages/coach/AIAssistant";
import CoachSettings from "./pages/coach/Settings";

import TraineeLayout from "./components/layout/TraineeLayout";
import TraineeDashboard from "./pages/trainee/Dashboard";
import Workouts from "./pages/trainee/Workouts";
import UploadVideo from "./pages/trainee/UploadVideo";
import TraineeFeedback from "./pages/trainee/Feedback";
import TraineeRecordings from "./pages/trainee/Recordings";
import AICoach from "./pages/trainee/AICoach";
import TraineeSettings from "./pages/trainee/Settings";
import TraineeTracker from "./pages/trainee/Tracker";
import TraineeNutrition from "./pages/trainee/Nutrition";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Coach Portal */}
            <Route path="/coach" element={<CoachLayout />}>
              <Route index element={<CoachDashboard />} />
              <Route path="trainees" element={<Trainees />} />
              <Route path="trainees/:id" element={<TraineeProfile />} />
              <Route path="sessions" element={<CoachSessions />} />
              <Route path="feedback" element={<CoachFeedback />} />
              <Route path="recordings" element={<CoachRecordings />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="settings" element={<CoachSettings />} />
            </Route>

            {/* Trainee Portal */}
            <Route path="/trainee" element={<TraineeLayout />}>
              <Route index element={<TraineeDashboard />} />
              <Route path="workouts" element={<Workouts />} />
              <Route path="upload" element={<UploadVideo />} />
              <Route path="feedback" element={<TraineeFeedback />} />
              <Route path="recordings" element={<TraineeRecordings />} />
              <Route path="tracker" element={<TraineeTracker />} />
              <Route path="nutrition" element={<TraineeNutrition />} />
              <Route path="ai-coach" element={<AICoach />} />
              <Route path="settings" element={<TraineeSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
