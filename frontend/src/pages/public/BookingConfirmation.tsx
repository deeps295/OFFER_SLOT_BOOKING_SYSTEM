import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { Booking } from '../../types';
import { QRCodeCard } from '../../components/QRCodeCard';
import { Skeleton } from '../../components/Skeleton';
import { useToast } from '../../hooks/useToast';
import { ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

export const BookingConfirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const refParam = searchParams.get('ref');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Lookup states
  const [searchRef, setSearchRef] = useState('');
  const [lookupTriggered, setLookupTriggered] = useState(false);

  // Trigger confetti if immediately redirected from a successful booking
  useEffect(() => {
    if (refParam) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      fetchBookingDetails(refParam);
    }
  }, [refParam]);

  const fetchBookingDetails = async (referenceCode: string) => {
    setLoading(true);
    setBooking(null);
    try {
      const data = await bookingService.getBookingByReference(referenceCode);
      setBooking(data);
      setLookupTriggered(true);
    } catch (err: any) {
      console.error(err);
      toast.error('Booking reference not found. Please double check the code.');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRef.trim()) {
      toast.warning('Please enter a booking reference code.');
      return;
    }
    fetchBookingDetails(searchRef.trim());
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      
      {/* If immediate booking success */}
      {refParam && booking && (
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center mx-auto text-2xl animate-bounce">
            🎉
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Booking Confirmed!</h1>
          <p className="text-sm text-slate-400 font-semibold max-w-md mx-auto">
            Your slot has been successfully reserved. Show the ticket below at the venue.
          </p>
        </div>
      )}

      {/* Lookup Bar (always visible if not immediate success or for looking up another) */}
      {(!refParam || !booking) && (
        <div className="max-w-md mx-auto p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-extrabold">Booking Ticket Lookup</h2>
            <p className="text-xs text-slate-400 font-medium">Enter your 6-digit reference (e.g. BK-XXXXXX) to view ticket.</p>
          </div>
          
          <form onSubmit={handleLookupSubmit} className="flex gap-2.5">
            <input
              type="text"
              placeholder="e.g. BK-482012"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              className="flex-1 px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 font-mono tracking-wider"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-brand-purple text-white hover:bg-brand-violet font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Lookup</span>}
            </button>
          </form>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="w-full max-w-sm mx-auto space-y-4">
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      )}

      {/* Result Display */}
      {!loading && booking && (
        <div className="space-y-6">
          
          {/* QR Code Ticket */}
          <QRCodeCard
            value={booking.bookingReference}
            customerName={booking.customerName}
            slotDate={booking.slotDate}
            slotTime={booking.slotTimeRange}
            numberOfPeople={booking.numberOfPeople}
          />

          {/* Additional details */}
          <div className="max-w-sm mx-auto p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold text-slate-400 space-y-3">
            <div className="flex justify-between">
              <span>Category/Offer:</span>
              <span className="text-slate-800 dark:text-slate-200">{booking.offerTitle}</span>
            </div>
            <div className="flex justify-between">
              <span>Contact Phone:</span>
              <span className="text-slate-800 dark:text-slate-200">{booking.phoneNumber}</span>
            </div>
            {booking.email && (
              <div className="flex justify-between">
                <span>Contact Email:</span>
                <span className="text-slate-800 dark:text-slate-200">{booking.email}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Booking Status:</span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wide font-extrabold ${
                booking.status === 'Cancelled' 
                  ? 'bg-red-500/10 text-red-500' 
                  : booking.status === 'Completed'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-brand-cyan/10 text-brand-cyan'
              }`}>
                {booking.status}
              </span>
            </div>
            
            {booking.status === 'Cancelled' && (
              <div className="pt-2 flex items-start gap-1.5 text-red-500 text-[10px] leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Notice: This reservation was cancelled. The reserved slot capacity has been released back into available inventory.</span>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Empty Lookup state */}
      {!loading && !booking && lookupTriggered && (
        <div className="p-8 text-center max-w-sm mx-auto border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
          <p className="font-bold">No active bookings found</p>
          <p className="text-xs text-slate-500 mt-1">Please confirm the 6-digit reference code is typed correctly.</p>
        </div>
      )}

      {/* Action links */}
      <div className="text-center">
        <Link 
          to="/offers" 
          className="inline-flex items-center space-x-1.5 px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-600 dark:text-slate-300 font-extrabold text-xs transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Browsing Offers</span>
        </Link>
      </div>

    </div>
  );
};
