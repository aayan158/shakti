import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Users, TrendingUp, ChevronRight, Zap, Target, BarChart3, Dumbbell } from "lucide-react";
import ShaktiLogo from "@/components/ShaktiLogo";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import logoSrc from "@/assets/shakti-logo.png";

const cubicEase: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.6 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
  visible: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.7, ease: cubicEase },
  },
};

const letterPull = {
  hidden: { opacity: 0, y: 60, rotateX: 40 },
  visible: {
    opacity: 1, y: 0, rotateX: 0,
    transition: { duration: 0.6, ease: cubicEase },
  },
};

const navReveal = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: 0.2, ease: "easeOut" as const },
  },
};

const glowPulse = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1, scale: 1,
    transition: { duration: 1.2, delay: 0.3, ease: "easeOut" as const },
  },
};

const line1 = "Train Smarter.";
const line2 = "Lift Better.";

const Landing = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // Hammer smash: tracks full page scroll
  const { scrollYProgress: pageScrollProgress } = useScroll();
  const hammerY = useTransform(pageScrollProgress, [0, 0.15, 0.25], [-120, 0, 60]);
  const hammerRotate = useTransform(pageScrollProgress, [0, 0.15, 0.25], [-45, 0, 15]);
  const hammerScale = useTransform(pageScrollProgress, [0, 0.15, 0.25], [0.6, 1.2, 1]);
  const hammerOpacity = useTransform(pageScrollProgress, [0, 0.05, 0.2, 0.4], [0, 0.15, 0.12, 0]);

  return (
    <div ref={pageRef} className="min-h-screen bg-background overflow-x-hidden">
      {/* Nav */}
      <motion.nav
        className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl"
        variants={navReveal} initial="hidden" animate="visible"
      >
        <div className="container mx-auto flex items-center justify-between h-16 px-6">
          <motion.div className="flex items-center gap-2" whileHover={{ scale: 1.05 }}>
            <motion.div
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 1.5, delay: 1, ease: "easeInOut" }}
            >
              <ShaktiLogo size={32} />
            </motion.div>
            <span className="font-heading font-bold text-xl text-foreground">Shakti</span>
          </motion.div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="btn-text text-muted-foreground hover:text-foreground" onClick={() => navigate("/login")}>
              Log In
            </Button>
            <Button className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue" onClick={() => navigate("/signup")}>
              Get Started
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section ref={heroRef} className="pt-32 pb-24 px-6 relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Animated background orbs */}
        <motion.div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(24 95% 56% / 0.08) 0%, transparent 70%)",
          }}
          variants={glowPulse} initial="hidden" animate="visible"
        />
        <motion.div
          className="absolute top-2/3 left-1/4 w-[400px] h-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(160 84% 44% / 0.06) 0%, transparent 70%)",
          }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/4 right-1/4 w-[300px] h-[300px] rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(24 95% 56% / 0.05) 0%, transparent 70%)",
          }}
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating grid lines */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(hsl(24 95% 56%) 1px, transparent 1px), linear-gradient(90deg, hsl(24 95% 56%) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Hammer smash background */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-[1]"
          style={{ y: hammerY, rotate: hammerRotate, scale: hammerScale, opacity: hammerOpacity }}
        >
          <img
            src={logoSrc}
            alt=""
            className="w-[500px] h-[500px] md:w-[700px] md:h-[700px] object-contain drop-shadow-[0_0_80px_hsl(25,100%,50%,0.3)]"
          />
        </motion.div>

        <motion.div
          className="container mx-auto text-center relative z-10"
          style={{ y: heroY, opacity: heroOpacity }}
        >
          <motion.div variants={stagger} initial="hidden" animate="visible">
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-xs btn-text text-accent mb-8">
                <motion.span
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Zap className="h-3 w-3" />
                </motion.span>
                AI-Powered Fitness Coaching
              </span>
            </motion.div>

            {/* Heading line 1 - letter by letter */}
            <motion.h1 className="text-5xl md:text-7xl lg:text-8xl font-heading font-extrabold text-foreground leading-tight mb-2"
              style={{ perspective: "600px" }}
            >
              <span className="inline-flex overflow-hidden">
                {line1.split("").map((char, i) => (
                  <motion.span
                    key={`l1-${i}`}
                    variants={letterPull}
                    className="inline-block"
                    style={{ display: char === " " ? "inline" : "inline-block" }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </span>
              <br />
              <span className="inline-flex overflow-hidden">
                {line2.split("").map((char, i) => (
                  <motion.span
                    key={`l2-${i}`}
                    variants={{
                      hidden: { opacity: 0, y: 60, rotateX: 40 },
                      visible: {
                        opacity: 1, y: 0, rotateX: 0,
                        transition: { duration: 0.6, delay: 0.08, ease: cubicEase },
                      },
                    }}
                    className="inline-block gradient-text"
                    style={{ display: char === " " ? "inline" : "inline-block" }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            {/* Animated underline */}
            <motion.div
              className="h-1 bg-gradient-to-r from-primary via-accent to-primary rounded-full mx-auto mb-8"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "180px", opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.4, ease: "easeOut" }}
            />

            {/* Subtitle */}
            <motion.p
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
              variants={fadeUp}
            >
              The professional platform connecting coaches and trainees. Track performance, deliver feedback, and build stronger athletes — all in one place.
            </motion.p>

            {/* Buttons */}
            <motion.div className="flex flex-col sm:flex-row gap-4 justify-center" variants={fadeUp}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue px-8 h-12" onClick={() => navigate("/signup")}>
                  Start Free <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" variant="outline" className="btn-text border-border text-foreground hover:bg-muted h-12 px-8" onClick={() => navigate("/login")}>
                  Log In
                </Button>
              </motion.div>
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
              className="mt-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
            >
              <motion.div
                className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 mx-auto flex justify-center"
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <motion.div
                  className="w-1.5 h-3 bg-primary rounded-full mt-2"
                  animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Three simple steps to transform your coaching workflow</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: "Connect", desc: "Coaches create profiles and trainees join their programs with a simple invite link." },
              { icon: Target, title: "Train & Track", desc: "Log workouts, upload form videos, and track progress with detailed analytics." },
              { icon: BarChart3, title: "Grow Together", desc: "Receive personalized feedback, review recordings, and smash your goals." },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                className="glass-panel-hover rounded-lg p-8 text-center"
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                whileHover={{ y: -5 }}
              >
                <motion.div
                  className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-5"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                >
                  <step.icon className="h-7 w-7 text-primary" />
                </motion.div>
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
              initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              whileHover={{ y: -3 }}
            >
              <motion.div
                className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-5"
                whileHover={{ scale: 1.1, rotate: -5 }}
              >
                <card.icon className="h-6 w-6 text-primary" />
              </motion.div>
              <h3 className="text-2xl font-heading font-bold text-foreground mb-3">{card.title}</h3>
              <p className="text-muted-foreground mb-5">{card.desc}</p>
              <ul className="space-y-2">
                {card.features.map((f, fi) => (
                  <motion.li
                    key={f}
                    className="flex items-center gap-2 text-sm text-foreground"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: fi * 0.1 + 0.3 }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {f}
                  </motion.li>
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
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/5" />
            <motion.div
              className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-primary/10 blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">Ready to Level Up?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join hundreds of coaches and athletes already using Shakti to train smarter.</p>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" className="btn-text bg-primary hover:bg-primary/90 text-primary-foreground glow-blue px-10 h-12" onClick={() => navigate("/signup")}>
                  Create Your Account <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShaktiLogo size={22} />
            <span className="font-heading font-bold text-foreground">Shakti</span>
          </div>
          <p className="text-muted-foreground text-sm">© 2026 Shakti. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
