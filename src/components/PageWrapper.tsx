import { ReactNode } from "react";
import { motion } from "framer-motion";

const PageWrapper = ({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3 }}
    className="p-6 lg:p-8 space-y-6"
  >
    <div>
      <h1 className="text-2xl lg:text-3xl font-heading font-bold text-foreground">{title}</h1>
      {subtitle && <p className="text-muted-foreground mt-1">{subtitle}</p>}
    </div>
    {children}
  </motion.div>
);

export default PageWrapper;
