import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import ShaktiLogo from "@/components/ShaktiLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, password);
    if (email.includes("coach")) navigate("/coach");
    else navigate("/trainee");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background relative overflow-hidden">
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <motion.div
        className="glass-panel rounded-2xl p-8 w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Dumbbell className="h-7 w-7 text-primary" />
            <span className="font-heading font-bold text-xl text-foreground">Shakti</span>
          </Link>
          <h1 className="text-2xl font-heading font-bold text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to continue your journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
          <Button type="submit" className="w-full btn-text bg-primary hover:bg-primary/90 text-primary-foreground h-11">
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-primary hover:underline font-medium">Sign Up</Link>
        </p>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Tip: Use "coach@" in email for Coach portal, anything else for Trainee.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
