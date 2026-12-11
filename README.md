<div align="center">

<img src="docs/logo.png" alt="Shakti logo" width="120" />

# Shakti

**Train smarter. Lift better.**

An AI-powered strength coaching platform that connects athletes with their coaches. It analyzes lifting form from video in the browser, turns recorded sessions into coaching notes, and tracks progress over time.

🏆 **1st Place at BISV Hacks** · [Devpost](https://devpost.com/software/shakti-u6j4qn)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-MoveNet-FF6F00?logo=tensorflow&logoColor=white)

</div>

---

## Overview

Most lifters train without a coach watching every rep, and most coaches can't review every set their athletes do. Shakti closes that gap. Athletes upload a lift and get instant feedback on their form. Coaches see their whole roster in one place: videos, session notes, PRs, and nutrition, with an AI assistant to help them program and give feedback.

## Features

### For athletes
- **AI form analysis**: upload a video of a squat, deadlift, bench, or other lift. **MoveNet** pose detection runs entirely in the browser (TensorFlow.js + WebGL), overlays a skeleton on every frame, and scores joint angles to flag form issues.
- **Session recordings to notes**: upload a recorded training session. Shakti transcribes it with **Deepgram**, then an LLM writes structured notes: summary, exercises and volume, key observations, a workout grade out of 10, and recommendations.
- **Progress tracker**: log bodyweight and personal records per exercise, with trends charted on your dashboard.
- **Nutrition log**: track meals and daily calories, protein, carbs, and fat.
- **AI Coach**: a chat assistant for training questions, powered by **Qwen3-8B** via Featherless AI.
- **Workouts and feedback**: view assigned sessions and read your coach's feedback.

### For coaches
- **Roster dashboard**: manage athletes, view individual profiles and history.
- **Sessions and programming**: schedule and assign workouts.
- **Feedback**: send form, mental, and nutrition feedback on athletes' lifts.
- **Recordings**: review session recordings and their AI-generated notes.
- **AI Assistant**: help with periodization, progress analysis, and feedback templates.

Access is role-based (coach vs. athlete), enforced by Supabase Auth and Postgres row-level security.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts |
| Pose estimation | TensorFlow.js, `@tensorflow-models/pose-detection` (MoveNet) |
| Backend | Supabase (Postgres, Auth, Row-Level Security, Edge Functions on Deno) |
| AI | Featherless AI (Qwen3-8B) for chat and summaries, Deepgram Nova-2 for speech-to-text |

## Project structure

```
shakti/
├── src/
│   ├── pages/
│   │   ├── Landing.tsx, Login.tsx, Signup.tsx
│   │   ├── coach/            # Coach portal: dashboard, trainees, sessions, feedback, AI assistant…
│   │   └── trainee/          # Athlete portal: workouts, upload, tracker, nutrition, AI coach…
│   ├── components/
│   │   ├── layout/           # CoachLayout / TraineeLayout (sidebar + route guards)
│   │   └── ui/               # shadcn/ui primitives
│   ├── lib/
│   │   ├── poseAnalysis.ts   # MoveNet inference, joint-angle math, skeleton drawing
│   │   ├── sessionAnalysis.ts# Deepgram transcription → LLM session notes
│   │   └── featherlessAI.ts  # Chat completions client
│   ├── context/AuthContext.tsx
│   └── integrations/supabase/
├── supabase/
│   ├── migrations/           # Database schema + RLS policies
│   └── functions/            # Edge functions (transcribe-video, opennote-journal)
└── public/
```

## Getting started

### Prerequisites
- Node.js 18+ and npm
- A [Supabase](https://supabase.com) project
- API keys for [Featherless AI](https://featherless.ai) and [Deepgram](https://deepgram.com)

### 1. Install

```bash
git clone https://github.com/aayan158/shakti.git
cd shakti
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your Supabase URL, anon key, and API keys. Also update the URL and key in `src/integrations/supabase/client.ts` to point at your project.

### 3. Set up the database

With the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase link --project-ref <your-project-id>
supabase db push                       # applies everything in supabase/migrations
supabase functions deploy transcribe-video
supabase secrets set DEEPGRAM_API_KEY=... FEATHERLESS_API_KEY=...
```

### 4. Run

```bash
npm run dev      # http://localhost:8080
npm run build    # production build → dist/
npm run lint
npm test
```

> **Note:** `VITE_*` variables are bundled into the client. That's fine for local development and demos, but for a real deployment, route the Featherless and Deepgram calls through Supabase Edge Functions (as `transcribe-video` already does) so the keys stay server-side.

## Team

Built by **Aayan Singh**, **Dhruv Gupta**, **Akshith Vattem**, and **Shravan Paladugula** for BISV Hacks, where it won 1st place.
