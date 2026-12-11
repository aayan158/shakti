import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import logoSrc from "@/assets/shakti-logo.png";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen bg-background overflow-hidden relative flex flex-col">

      {/* NAV */}
      <motion.nav
        className="relative z-50 border-b border-white/5 bg-background/90 backdrop-blur-xl shrink-0"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="container mx-auto flex items-center justify-between h-14 px-6">
          <span className="font-display text-2xl tracking-widest text-foreground">SHAKTI</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-condensed font-semibold tracking-wider text-muted-foreground hover:text-foreground transition-colors uppercase"
            >
              Log In
            </button>
            <motion.button
              onClick={() => navigate("/signup")}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-5 py-2 text-sm font-condensed font-semibold tracking-wider bg-primary text-primary-foreground uppercase"
              style={{ clipPath: "polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)" }}
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* HERO — fills remaining viewport */}
      <section className="relative flex-1 flex items-center overflow-hidden">

        {/* Grain texture */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none z-[1]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "128px",
          }}
        />

        {/* Grid lines */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(hsl(24 95% 56%) 1px, transparent 1px), linear-gradient(90deg, hsl(24 95% 56%) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            opacity: 0.025,
          }}
        />

        {/* Accent side lines */}
        <motion.div
          className="absolute left-0 top-0 h-full w-[3px] origin-top"
          style={{ background: "linear-gradient(to bottom, transparent 0%, hsl(24 95% 56% / 0.7) 50%, transparent 100%)" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.6 }}
        />
        <motion.div
          className="absolute right-0 top-0 h-full w-[3px] origin-top"
          style={{ background: "linear-gradient(to bottom, transparent 0%, hsl(155 70% 62% / 0.5) 50%, transparent 100%)" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.8 }}
        />

        {/* ── HAMMER SMASH ───────────────────────────────────────────────── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[2]">
          {/* Hammer drops from top and slams */}
          <motion.img
            src={logoSrc}
            alt=""
            className="w-[320px] h-[320px] md:w-[480px] md:h-[480px] object-contain select-none"
            initial={{ y: "-110vh", rotate: -80, opacity: 1 }}
            animate={{ y: 0, rotate: 0, opacity: 0.09 }}
            transition={{
              y: { duration: 0.65, delay: 0.4, ease: [0.22, 1, 0.36, 1] },
              rotate: { duration: 0.55, delay: 0.45, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.3, delay: 1.05 },
            }}
            style={{ filter: "drop-shadow(0 0 80px hsl(155 70% 62% / 0.5))" }}
          />

          {/* Impact flash */}
          <motion.div
            className="absolute inset-0"
            style={{ background: "radial-gradient(circle at 50% 50%, hsl(155 70% 62% / 0.18) 0%, transparent 60%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.35, delay: 1.05 }}
          />

          {/* Shockwave ring 1 */}
          <motion.div
            className="absolute rounded-full"
            style={{ border: "1px solid hsl(155 70% 62% / 0.4)" }}
            initial={{ width: 0, height: 0, opacity: 0.7 }}
            animate={{ width: "90vmin", height: "90vmin", opacity: 0 }}
            transition={{ duration: 0.75, delay: 1.08, ease: "easeOut" }}
          />
          {/* Shockwave ring 2 */}
          <motion.div
            className="absolute rounded-full"
            style={{ border: "1px solid hsl(155 70% 62% / 0.25)" }}
            initial={{ width: 0, height: 0, opacity: 0.5 }}
            animate={{ width: "130vmin", height: "130vmin", opacity: 0 }}
            transition={{ duration: 0.9, delay: 1.12, ease: "easeOut" }}
          />
          {/* Shockwave ring 3 */}
          <motion.div
            className="absolute rounded-full"
            style={{ border: "1px solid hsl(155 70% 62% / 0.15)" }}
            initial={{ width: 0, height: 0, opacity: 0.4 }}
            animate={{ width: "170vmin", height: "170vmin", opacity: 0 }}
            transition={{ duration: 1.1, delay: 1.16, ease: "easeOut" }}
          />
        </div>

        {/* HERO TEXT — appears after hammer lands */}
        <div className="container mx-auto px-6 relative z-10">

          {/* Eyebrow */}
          <motion.p
            className="font-condensed font-semibold text-sm tracking-[0.35em] text-primary uppercase mb-3"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 1.35 }}
          >
            ◆ &nbsp;AI-Powered Fitness Coaching
          </motion.p>

          {/* Heading */}
          <div className="overflow-hidden pb-2">
            <motion.h1
              className="font-display text-foreground"
              style={{ fontSize: "clamp(3.5rem, 10vw, 9rem)", letterSpacing: "0.02em", lineHeight: 1 }}
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
            >
              TRAIN SMARTER.
            </motion.h1>
          </div>
          <div className="overflow-hidden pb-2 mb-7">
            <motion.h1
              className="font-display"
              style={{
                fontSize: "clamp(3.5rem, 10vw, 9rem)",
                letterSpacing: "0.02em",
                lineHeight: 1,
                WebkitTextStroke: "2px hsl(24 95% 56%)",
                color: "transparent",
                filter: "drop-shadow(0 0 18px hsl(24 95% 56% / 0.55))",
              }}
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, delay: 1.38, ease: [0.22, 1, 0.36, 1] }}
            >
              LIFT HARDER.
            </motion.h1>
          </div>

          {/* CTAs */}
          <motion.div
            className="flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.9 }}
          >
            <motion.button
              onClick={() => navigate("/signup")}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="font-condensed font-bold tracking-[0.2em] text-base uppercase px-10 py-4 bg-primary text-primary-foreground"
              style={{ clipPath: "polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)" }}
            >
              Get Started →
            </motion.button>
            <button
              onClick={() => navigate("/login")}
              className="font-condensed font-semibold tracking-[0.2em] text-base uppercase px-8 py-4 border border-white/15 text-foreground hover:border-white/40 transition-colors"
            >
              Log In
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
