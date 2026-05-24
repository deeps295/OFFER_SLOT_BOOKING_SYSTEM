import React from 'react';
import { Scan, ShieldCheck } from 'lucide-react';

interface QRCodeCardProps {
  value: string; // e.g. booking reference
  customerName: string;
  slotDate: string;
  slotTime: string;
  numberOfPeople: number;
}

export const QRCodeCard: React.FC<QRCodeCardProps> = ({
  value,
  customerName,
  slotDate,
  slotTime,
  numberOfPeople
}) => {
  return (
    <div className="w-full max-w-sm mx-auto overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-xl border-dashed">
      
      {/* Top Details Ticket style */}
      <div className="p-6 space-y-4 relative">
        
        {/* Ticket punch holes decorations */}
        <div className="absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-brand-dark border-r border-slate-200 dark:border-slate-800" />
        <div className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-brand-dark border-l border-slate-200 dark:border-slate-800" />

        <div className="flex items-center justify-between text-xs text-brand-purple dark:text-brand-cyan font-bold tracking-widest uppercase">
          <span>Booking Ticket</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Verified
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Guest Name</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{customerName}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Date & Time</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {new Date(slotDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}, {slotTime}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Seats reserved</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {numberOfPeople} {numberOfPeople > 1 ? 'People' : 'Person'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket divider dashed */}
      <div className="relative flex items-center justify-center py-2 shrink-0 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="w-full border-t-2 border-dashed border-slate-200 dark:border-slate-800" />
      </div>

      {/* Bottom QR Section */}
      <div className="p-6 flex flex-col items-center justify-center space-y-4">
        
        {/* Mock QR SVG representation */}
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-inner flex items-center justify-center relative group">
          <svg className="w-36 h-36 text-slate-900" viewBox="0 0 100 100">
            {/* Corners anchors */}
            <path d="M5,5 h20 v5 h-15 v15 h-5 z" fill="currentColor" />
            <path d="M5,10 h15 v5 h-15 z M10,5 v15 h5 v-15 z" fill="currentColor" />
            
            <path d="M75,5 h20 v20 h-5 v-15 h-15 z" fill="currentColor" />
            <path d="M80,10 h15 v5 h-15 z M85,5 v15 h5 v-15 z" fill="currentColor" />
            
            <path d="M5,75 h5 v15 h15 v5 h-20 z" fill="currentColor" />
            <path d="M10,85 h15 v5 h-15 z M15,80 v15 h5 v-15 z" fill="currentColor" />
            
            {/* Central simulated matrix blocks */}
            <rect x="30" y="10" width="10" height="5" fill="currentColor" />
            <rect x="55" y="15" width="15" height="10" fill="currentColor" />
            <rect x="10" y="30" width="20" height="5" fill="currentColor" />
            <rect x="35" y="35" width="30" height="30" fill="currentColor" />
            <rect x="15" y="50" width="10" height="15" fill="currentColor" />
            <rect x="75" y="45" width="15" height="15" fill="currentColor" />
            <rect x="70" y="70" width="20" height="5" fill="currentColor" />
            <rect x="80" y="80" width="15" height="15" fill="currentColor" />
            <rect x="40" y="75" width="20" height="10" fill="currentColor" />
            <rect x="15" y="70" width="5" height="5" fill="currentColor" />
          </svg>
          
          <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl cursor-pointer">
            <div className="text-center text-white space-y-1">
              <Scan className="w-6 h-6 mx-auto text-brand-cyan animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider block">Scan QR Code</span>
            </div>
          </div>
        </div>

        <div className="text-center space-y-1">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Reference Code</p>
          <p className="text-lg font-black text-brand-purple dark:text-brand-cyan font-mono tracking-wider">{value}</p>
        </div>

      </div>

    </div>
  );
};
