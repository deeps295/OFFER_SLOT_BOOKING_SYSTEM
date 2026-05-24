import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  endDate: string;
  className?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ endDate, className = '' }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(endDate) - +new Date();
      
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isExpired: false
      });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [endDate]);

  if (timeLeft.isExpired) {
    return (
      <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-red-500/10 bg-red-500/10 text-red-500 font-extrabold justify-center ${className}`}>
        <Clock className="w-3.5 h-3.5" />
        <span>Offer Expired</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center space-x-2 px-3 py-1.5 rounded-xl border border-brand-purple/20 bg-[#0F172A]/70 backdrop-blur-xs text-white font-bold text-center ${className}`}>
      <Clock className="w-3.5 h-3.5 text-brand-cyan animate-pulse" />
      <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Ends In:</span>
      <div className="flex space-x-1 font-mono text-xs">
        {timeLeft.days > 0 && (
          <>
            <span className="text-brand-cyan">{timeLeft.days}d</span>
            <span className="text-slate-400">:</span>
          </>
        )}
        <span>{String(timeLeft.hours).padStart(2, '0')}h</span>
        <span className="text-slate-400">:</span>
        <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>
        <span className="text-slate-400">:</span>
        <span className="text-brand-cyan">{String(timeLeft.seconds).padStart(2, '0')}s</span>
      </div>
    </div>
  );
};
