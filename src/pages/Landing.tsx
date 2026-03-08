import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Dumbbell, Users, Brain, TrendingUp, ChevronRight, Zap, Target, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" as const },
  }),
};

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-7 w-7 text-primary" />
            <span className="font-heading font-bold text-xl text-foreground">Shakti</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="btn-text text-muted-foreground hover:text-foreground" onClick={() => navigate("/login")}>
              Log In
            </Button>
            <Button className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue" onClick={() => navigate("/signup")}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="container mx-auto text-center relative z-10">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-xs btn-text text-accent mb-6">
              <Zap className="h-3 w-3" /> AI-Powered Fitness Coaching
            </span>
          </motion.div>
          <motion.h1
            className="text-5xl md:text-7xl font-heading font-extrabold text-foreground leading-tight mb-6"
            variants={fadeUp} initial="hidden" animate="visible" custom={1}
          >
            Train Smarter.<br />
            <span className="gradient-text">Lift Better.</span>
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            variants={fadeUp} initial="hidden" animate="visible" custom={2}
          >
            The professional platform connecting coaches and trainees. Track performance, deliver feedback, and build stronger athletes — all in one place.
          </motion.p>
          <motion.div className="flex flex-col sm:flex-row gap-4 justify-center" variants={fadeUp} initial="hidden" animate="visible" custom={3}>
            <Button size="lg" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue px-8 h-12" onClick={() => navigate("/signup")}>
              Start Free <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" className="btn-text border-border text-foreground hover:bg-muted h-12 px-8" onClick={() => navigate("/login")}>
              Log In
            </Button>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.h2
            className="text-3xl md:text-4xl font-heading font-bold text-center text-foreground mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            How It Works
          </motion.h2>
          <p className="text-muted-foreground text-center mb-14 max-w-xl mx-auto">Three simple steps to transform your coaching workflow</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: "Connect", desc: "Coaches create profiles and trainees join their programs with a simple invite link." },
              { icon: Target, title: "Train & Track", desc: "Log workouts, upload form videos, and track progress with detailed analytics." },
              { icon: BarChart3, title: "Grow Together", desc: "Receive personalized feedback, review recordings, and smash your goals." },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                className="glass-panel-hover rounded-lg p-8 text-center"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
              >
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-5">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Coaches / Trainees */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="container mx-auto grid md:grid-cols-2 gap-10">
          {[
            {
              title: "For Coaches",
              desc: "Manage your roster, deliver targeted feedback, and track every trainee's progress from one powerful dashboard.",
              features: ["Trainee management dashboard", "Video review & feedback tools", "Voice recording annotations", "AI-powered insights (coming soon)"],
              icon: Dumbbell,
            },
            {
              title: "For Trainees",
              desc: "Upload your workout videos, receive expert coaching feedback, and watch your performance improve week by week.",
              features: ["Workout logging & history", "Video upload & analysis", "Coach feedback inbox", "Performance tracking"],
              icon: TrendingUp,
            },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              className="glass-panel-hover rounded-lg p-8"
              initial={{ opacity: 0, x: i === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5 }}
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-5">
                <card.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-foreground mb-3">{card.title}</h3>
              <p className="text-muted-foreground mb-5">{card.desc}</p>
              <ul className="space-y-2">
                {card.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <motion.div
            className="glass-panel rounded-2xl p-12 max-w-3xl mx-auto relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/5" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">Ready to Level Up?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join hundreds of coaches and athletes already using Shakti to train smarter.</p>
              <Button size="lg" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue px-10 h-12" onClick={() => navigate("/signup")}>
                Create Your Account <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5 text-primary" />
            <span className="font-heading font-bold text-foreground">Shakti</span>
          </div>
          <p className="text-muted-foreground text-sm">© 2026 Shakti. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
