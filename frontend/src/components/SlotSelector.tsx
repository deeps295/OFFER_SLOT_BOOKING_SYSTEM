import React, { useState } from 'react';
import { OfferSlot } from '../types';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

interface SlotSelectorProps {
  slots: OfferSlot[];
  selectedSlotId: string;
  onChange: (slotId: string) => void;
}

export const SlotSelector: React.FC<SlotSelectorProps> = ({
  slots,
  selectedSlotId,
  onChange,
}) => {
  // Sort slots by date and time
  const sortedSlots = [...slots].sort((a, b) => {
    const dateDiff = new Date(a.slotDate).getTime() - new Date(b.slotDate).getTime();
    if (dateDiff !== 0) return dateDiff;
    return a.startTime.localeCompare(b.startTime);
  });

  // Extract unique dates
  const uniqueDates = Array.from(new Set(sortedSlots.map(s => s.slotDate.split('T')[0])));
  
  // Set default selected date
  const [selectedDate, setSelectedDate] = useState<string>(
    uniqueDates[0] || ''
  );

  // Filter slots for selected date
  const filteredSlots = sortedSlots.filter(s => s.slotDate.split('T')[0] === selectedDate);

  const formatDateLabel = (dateStr: string) => {
    const dateObj = new Date(dateStr);
    const day = dateObj.toLocaleDateString('en-US', { day: '2-digit' });
    const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
    return { day, weekday, month };
  };

  return (
    <div className="space-y-6">
      
      {/* Date Selector horizontal list */}
      <div className="space-y-2">
        <label className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-brand-purple" />
          1. Select Date
        </label>
        
        {uniqueDates.length === 0 ? (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center bg-slate-100 dark:bg-slate-900/50 flex items-center justify-center gap-2 text-sm text-slate-400">
            <AlertCircle className="w-4 h-4" />
            <span>No slots scheduled for this offer.</span>
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {uniqueDates.map((dateStr) => {
              const { day, weekday, month } = formatDateLabel(dateStr);
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex flex-col items-center min-w-[70px] p-3 rounded-2xl border text-center transition-all ${
                    isSelected
                      ? 'border-brand-purple bg-brand-purple/10 text-brand-purple font-extrabold shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-500 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wider">{weekday}</span>
                  <span className="text-xl font-extrabold my-0.5">{day}</span>
                  <span className="text-[10px] font-semibold">{month}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Time Slot List */}
      {selectedDate && (
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-cyan" />
            2. Select Time Window
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredSlots.map((slot) => {
              const isSelected = slot.id === selectedSlotId;
              const isFull = slot.bookedCount >= slot.capacity || slot.status === 'Full';
              const isClosed = slot.status === 'Closed' || slot.status === 'Cancelled';
              const isDisabled = isFull || isClosed;

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onChange(slot.id)}
                  className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-brand-purple dark:border-brand-violet bg-brand-purple/5 text-slate-900 dark:text-white ring-1 ring-brand-purple'
                      : isDisabled
                        ? 'bg-slate-100 dark:bg-slate-950/20 border-slate-200 dark:border-slate-850 opacity-40 cursor-not-allowed text-slate-400'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-sm font-bold flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {slot.startTime} - {slot.endTime}
                    </span>
                    <span className="text-[11px] block font-medium text-slate-400">
                      {isClosed 
                        ? 'Unavailable' 
                        : isFull 
                          ? 'Fully Booked' 
                          : `${slot.capacity - slot.bookedCount} spots available`}
                    </span>
                  </div>

                  {/* Status Indicator */}
                  <div>
                    {isClosed ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-slate-200 dark:bg-slate-800 text-slate-400">
                        Closed
                      </span>
                    ) : isFull ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide bg-red-500/10 text-red-500">
                        Sold Out
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide transition-colors ${
                        isSelected 
                          ? 'bg-brand-purple text-white' 
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {isSelected ? 'Selected' : 'Open'}
                      </span>
                    )}
                  </div>

                </button>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
