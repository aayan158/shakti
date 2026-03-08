export const mockTrainees = [
  { id: "1", name: "Sarah Miller", program: "Strength Building", progress: 78, avatar: "SM", lastActive: "2 hours ago" },
  { id: "2", name: "James Chen", program: "Weight Loss", progress: 65, avatar: "JC", lastActive: "1 day ago" },
  { id: "3", name: "Maya Patel", program: "Powerlifting", progress: 92, avatar: "MP", lastActive: "30 min ago" },
  { id: "4", name: "David Kim", program: "Functional Fitness", progress: 45, avatar: "DK", lastActive: "3 hours ago" },
  { id: "5", name: "Emily Ross", program: "Bodybuilding", progress: 83, avatar: "ER", lastActive: "5 hours ago" },
  { id: "6", name: "Carlos Rivera", program: "Athletic Performance", progress: 71, avatar: "CR", lastActive: "1 hour ago" },
];

export const mockFeedback = [
  { id: "1", trainee: "Sarah Miller", category: "Technique", session: "Squat Day", message: "Great depth on your squats today. Keep focusing on driving through your heels.", timestamp: "2 hours ago" },
  { id: "2", trainee: "James Chen", category: "Motivation", session: "HIIT Circuit", message: "Incredible effort pushing through the last set! Your endurance is improving.", timestamp: "1 day ago" },
  { id: "3", trainee: "Maya Patel", category: "Correction", session: "Deadlift PR Attempt", message: "Watch your lower back rounding on the heavier sets. Try engaging your lats more.", timestamp: "3 hours ago" },
  { id: "4", trainee: "David Kim", category: "Praise", session: "Upper Body", message: "Outstanding form on bench press. Your setup is looking very consistent.", timestamp: "5 hours ago" },
];

export const mockRecordings = [
  { id: "1", trainee: "Sarah Miller", title: "Post-Session Review", duration: "3:24", date: "Today", hasTranscript: true },
  { id: "2", trainee: "James Chen", title: "Form Correction Notes", duration: "1:52", date: "Yesterday", hasTranscript: true },
  { id: "3", trainee: "Maya Patel", title: "Program Adjustment", duration: "5:10", date: "2 days ago", hasTranscript: false },
];

export const mockWorkouts = [
  { id: "1", name: "Upper Body Strength", date: "Today", duration: "65 min", exercises: ["Bench Press 4×8", "OHP 3×10", "Barbell Row 4×8", "Lateral Raises 3×15", "Tricep Dips 3×12"], notes: "Felt strong today" },
  { id: "2", name: "Lower Body Power", date: "Yesterday", duration: "70 min", exercises: ["Squat 5×5", "Romanian Deadlift 4×8", "Leg Press 3×12", "Lunges 3×10", "Calf Raises 4×15"], notes: "PR on squats!" },
  { id: "3", name: "Full Body Circuit", date: "3 days ago", duration: "50 min", exercises: ["Deadlift 3×5", "Pull-Ups 4×8", "Push-Ups 3×20", "Kettlebell Swings 3×15"], notes: "" },
];

export const mockActivities = [
  { id: "1", text: "Sarah Miller completed Upper Body Strength", time: "2 hours ago", type: "workout" },
  { id: "2", text: "New feedback sent to James Chen", time: "3 hours ago", type: "feedback" },
  { id: "3", text: "Maya Patel uploaded a new video", time: "5 hours ago", type: "upload" },
  { id: "4", text: "David Kim started Functional Fitness program", time: "1 day ago", type: "program" },
  { id: "5", text: "Emily Ross hit a new PR on Deadlift", time: "1 day ago", type: "achievement" },
];

export const exerciseOptions = [
  "Squat", "Deadlift", "Bench Press", "Overhead Press", "Lunges",
  "Barbell Row", "Pull-Ups", "Push-Ups", "Leg Press", "Romanian Deadlift",
];

export const feedbackCategories = ["Technique", "Motivation", "Correction", "Praise"];
