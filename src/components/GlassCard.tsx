import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

const GlassCard = ({ children, className, hover = false, onClick }: GlassCardProps) => (
  <div
    onClick={onClick}
    className={cn(
      "rounded-lg p-6",
      hover ? "glass-panel-hover cursor-pointer" : "glass-panel",
      onClick && "cursor-pointer",
      className
    )}
  >
    {children}
  </div>
);

export default GlassCard;
