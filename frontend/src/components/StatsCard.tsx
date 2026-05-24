import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  colorClass?: string; // e.g. text-brand-purple
  bgGlowClass?: string; // e.g. glow-purple
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  colorClass = 'text-brand-purple',
  bgGlowClass = 'glow-purple'
}) => {
  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.01 }}
      className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between transition-all duration-300 ${bgGlowClass}`}
    >
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <h3 className="text-3xl font-extrabold text-slate-950 dark:text-white">
          {value}
        </h3>
        
        {trend && (
          <div className="flex items-center space-x-1.5 text-xs font-bold">
            {trend.isPositive ? (
              <span className="flex items-center text-emerald-500 gap-0.5 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3.5 h-3.5" />
                +{trend.value}%
              </span>
            ) : (
              <span className="flex items-center text-red-500 gap-0.5 bg-red-500/10 px-2 py-0.5 rounded-full">
                <TrendingDown className="w-3.5 h-3.5" />
                -{trend.value}%
              </span>
            )}
            <span className="text-slate-400 font-medium">vs last week</span>
          </div>
        )}
      </div>

      <div className={`p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>

    </motion.div>
  );
};
