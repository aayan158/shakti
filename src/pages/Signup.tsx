import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, UserRole } from "@/context/AuthContext";
import { Mail, Lock, User, Eye, EyeOff, Dumbbell } from "lucide-react";
import ShaktiLogo from "@/components/ShaktiLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole | null>(null);
  const [showPass, setShowPass] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;
    signup(name, email, password, role);
    navigate(role === "coach" ? "/coach" : "/trainee");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background relative overflow-hidden">
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <motion.div
        className="glass-panel rounded-2xl p-8 w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Dumbbell className="h-7 w-7 text-primary" />
            <span className="font-heading font-bold text-xl text-foreground">Shakti</span>
          </Link>
          <h1 className="text-2xl font-heading font-bold text-foreground">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Choose your role and get started</p>
        </div>

        {/* Role Selection */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {(["coach", "trainee"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`p-4 rounded-lg border text-center transition-all duration-200 ${
                role === r
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-muted text-muted-foreground hover:border-primary/50"
              }`}
            >
              <Dumbbell className={`h-6 w-6 mx-auto mb-2 ${role === r ? "text-primary" : "text-muted-foreground"}`} />
              <span className="font-heading font-semibold text-sm capitalize">{r}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)}
              className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground h-11" required />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="pl-10 bg-muted border-border text-foreground placeholder:text-muted-foreground h-11" required />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Password" type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
              className="pl-10 pr-10 bg-muted border-border text-foreground placeholder:text-muted-foreground h-11" required />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <Button type="submit" disabled={!role} className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground h-11 disabled:opacity-50">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary hover:underline font-medium">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
