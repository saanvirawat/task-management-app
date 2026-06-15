import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export function MetricCard({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: LucideIcon; tone: string }) {
  return (
    <motion.div whileHover={{ y: -3 }} className="panel rounded-lg p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}><Icon size={18} /></span>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-normal">{value}</p>
    </motion.div>
  );
}
