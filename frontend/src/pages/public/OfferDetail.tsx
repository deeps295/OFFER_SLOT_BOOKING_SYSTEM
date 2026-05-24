import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { offerService } from '../../services/offerService';
import { Offer } from '../../types';
import { SlotSelector } from '../../components/SlotSelector';
import { BookingModal } from '../../components/BookingModal';
import { CountdownTimer } from '../../components/CountdownTimer';
import { Skeleton } from '../../components/Skeleton';
import { useToast } from '../../hooks/useToast';
import { 
  Building, 
  MapPin, 
  Phone, 
  Clock, 
  Info, 
  Star, 
  Share2, 
  FileCheck,
  ShieldCheck,
  ChevronLeft,
  ArrowRight
} from 'lucide-react';

export const OfferDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    const fetchOfferDetails = async () => {
      if (!id) return;
      try {
        const data = await offerService.getOfferById(id);
        setOffer(data);
      } catch (err: any) {
        console.error(err);
        toast.error('Failed to load offer details. It may have expired or been deleted.');
        navigate('/offers');
      } finally {
        setLoading(false);
      }
    };
    fetchOfferDetails();
  }, [id, navigate, toast]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!offer) return null;

  // Find currently selected slot details
  const selectedSlot = offer.slots.find(s => s.id === selectedSlotId);
  
  // Total capacity calculations
  const totalCapacity = offer.slots.reduce((sum, s) => sum + s.capacity, 0);
  const totalBooked = offer.slots.reduce((sum, s) => sum + s.bookedCount, 0);
  const totalAvailable = Math.max(0, totalCapacity - totalBooked);
  const isSoldOut = totalAvailable === 0;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard! Share it with friends.');
  };

  const handleBookingSuccess = (bookingRef: string) => {
    navigate(`/booking/confirmation?ref=${bookingRef}`);
  };

  // Mock Reviews
  const mockReviews = [
    { name: 'Aditya Sen', rating: 5, date: '2 days ago', text: 'Incredible deal! Got 7-day gym access at just 199. Clean gym, highly recommended.' },
    { name: 'Meera Nair', rating: 4, date: '1 week ago', text: 'Very clean salon, haircut was precise and stylist was polite. Will book again.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Back button */}
      <Link 
        to="/offers" 
        className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan font-bold transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to listings</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Block */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-brand-cyan text-slate-950">
                {offer.category}
              </span>
              <button 
                onClick={handleShare}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                {offer.title}
              </h1>
              <div className="flex items-center text-xs text-slate-400 font-bold space-x-3">
                <span className="flex items-center gap-1">
                  <Building className="w-4 h-4 text-brand-purple" />
                  {offer.businessName || 'Pulse Fitness Arena'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  4.8 Rating
                </span>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            <div className="space-y-1.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Offer Description</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {offer.description}
              </p>
            </div>
          </div>

          {/* Slot Scheduler selection block */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80">
            <SlotSelector 
              slots={offer.slots} 
              selectedSlotId={selectedSlotId}
              onChange={setSelectedSlotId}
            />
          </div>

          {/* Terms & Conditions list */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-brand-purple" />
              Terms and Conditions
            </h3>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium space-y-2">
              {offer.termsAndConditions ? (
                offer.termsAndConditions.split(/\n|\d\.\s/).filter(t => t.trim()).map((t, i) => (
                  <p key={i} className="flex items-start gap-1.5">
                    <span className="text-brand-cyan mt-0.5">•</span>
                    <span>{t.trim()}</span>
                  </p>
                ))
              ) : (
                <p>1. Present Booking confirmation at reception on arrival. 2. Standard service booking policy applies.</p>
              )}
            </div>
          </div>

          {/* Merchant Info Mock card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-brand-cyan" />
              Merchant Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-600 dark:text-slate-300">102, Active Health Boulevard, Near Central Park, Mumbai</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  <span className="text-slate-650 dark:text-slate-350">+91 98765 43210</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-300">Operational: 06:00 AM - 10:00 PM</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                  <span className="text-emerald-500">Government Verified Merchant</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Visitor Reviews</h3>
            <div className="space-y-4">
              {mockReviews.map((rev, idx) => (
                <div key={idx} className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-850 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                    <span>{rev.name}</span>
                    <span>{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    "{rev.text}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column Checkout Sticky Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 shadow-xl space-y-6">
            
            {/* Price Box */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Exclusive Deal Price</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-black text-slate-950 dark:text-white">₹{offer.offerPrice}</span>
                <span className="text-sm text-slate-400 line-through">₹{offer.originalPrice}</span>
                <span className="text-xs font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Save {Math.round(offer.discountPercentage)}%
                </span>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            {/* Countdown Banner */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Time Left to Reserve</span>
              <CountdownTimer endDate={offer.endDate} className="w-full text-center" />
            </div>

            {/* Booking Slot Selection confirmation */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Selected Slot</span>
              {selectedSlot ? (
                <div className="p-3.5 rounded-2xl border border-brand-purple/20 bg-brand-purple/5 text-xs text-slate-800 dark:text-slate-200 font-bold space-y-0.5">
                  <p className="text-brand-purple dark:text-brand-cyan">Slot Confirmed</p>
                  <p>Date: {new Date(selectedSlot.slotDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}</p>
                  <p>Time: {selectedSlot.startTime} - {selectedSlot.endTime}</p>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 text-xs text-slate-400 flex items-center justify-center gap-1.5 text-center font-medium">
                  <Info className="w-4 h-4 shrink-0 text-brand-purple" />
                  <span>Choose a date and time slot from the scheduler on the left to proceed.</span>
                </div>
              )}
            </div>

            {/* Book Now trigger CTA */}
            <button
              type="button"
              disabled={!selectedSlotId || isSoldOut}
              onClick={() => setBookingModalOpen(true)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-extrabold shadow-lg shadow-purple-500/25 hover:scale-101 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isSoldOut ? (
                <span>All Slots Booked</span>
              ) : (
                <>
                  <span>Proceed to Reservation</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Safety Indicator */}
            <div className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1.5 text-center mt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Free reservations. No payment details required.</span>
            </div>

          </div>
        </div>

      </div>

      {/* Booking Form Modal container */}
      {selectedSlot && (
        <BookingModal
          offer={offer}
          slot={selectedSlot}
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          onSuccess={handleBookingSuccess}
        />
      )}

    </div>
  );
};
