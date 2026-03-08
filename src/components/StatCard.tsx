import { ReactNode } from "react";
import { motion } from "framer-motion";
import GlassCard from "./GlassCard";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  delay?: number;
}

const StatCard = ({ label, value, icon, trend, delay = 0 }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
  >
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <span className="text-muted-foreground text-sm">{label}</span>
        <div className="text-primary">{icon}</div>
      </div>
      <div className="stat-number text-3xl text-foreground">{value}</div>
      {trend && <p className="text-success text-xs mt-2">{trend}</p>}
    </GlassCard>
  </motion.div>
);

export default StatCard;
