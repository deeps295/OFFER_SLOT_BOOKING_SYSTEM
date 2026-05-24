import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, Mail, FileText, ShoppingBag, Loader2 } from 'lucide-react';
import { Offer, OfferSlot } from '../types';
import { bookingService } from '../services/bookingService';
import { useToast } from '../hooks/useToast';

interface BookingModalProps {
  offer: Offer;
  slot: OfferSlot;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (bookingRef: string) => void;
}

// Zod Schema
const bookingSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  phoneNumber: z.string().min(8, 'Phone number must be at least 8 digits'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  numberOfPeople: z.number().min(1, 'At least 1 person is required'),
  specialNote: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  slot,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  // Available seats inside slot
  const remainingSeats = slot.capacity - slot.bookedCount;
  // Maximum booking limit per customer
  const maxLimit = Math.min(remainingSeats, offer.maxBookingPerCustomer);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      customerName: '',
      phoneNumber: '',
      email: '',
      numberOfPeople: 1,
      specialNote: '',
    },
  });

  const selectedCount = watch('numberOfPeople') || 1;

  const onSubmit = async (values: BookingFormValues) => {
    if (values.numberOfPeople > maxLimit) {
      toast.error(`You cannot book more than ${maxLimit} seats.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await bookingService.createBooking({
        SelectedSlotId: slot.id,
        CustomerName: values.customerName,
        PhoneNumber: values.phoneNumber,
        Email: values.email || undefined,
        NumberOfPeople: values.numberOfPeople,
        SpecialNote: values.specialNote || undefined,
      });
      toast.success('Your offer slot has been successfully reserved!');
      onSuccess(response.bookingReference);
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to submit booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl flex flex-col max-h-[90vh]"
          >
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-brand-purple" />
                  Confirm Reservation
                </h3>
                <p className="text-xs text-slate-400 font-medium">Please review slot and enter contact info.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto p-6 space-y-5 flex-1">
              
              {/* Offer Slot Summary */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-2">
                <p className="text-[10px] text-brand-cyan uppercase font-bold tracking-widest">{offer.category}</p>
                <h4 className="font-extrabold text-sm truncate">{offer.title}</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-400 font-bold">
                  <span>Date: {new Date(slot.slotDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  <span>Time: {slot.startTime} - {slot.endTime}</span>
                  <span className="text-brand-violet">Price: ₹{offer.offerPrice} / person</span>
                </div>
              </div>

              {/* Form Input fields */}
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 block">Full Name</label>
                <div className="relative">
                  <input
                    {...register('customerName')}
                    type="text"
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
                  />
                  <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                </div>
                {errors.customerName && <p className="text-xs text-red-500 font-semibold">{errors.customerName.message}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 block">Phone Number</label>
                <div className="relative">
                  <input
                    {...register('phoneNumber')}
                    type="tel"
                    placeholder="e.g. 9876543210"
                    className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
                  />
                  <Phone className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                </div>
                {errors.phoneNumber && <p className="text-xs text-red-500 font-semibold">{errors.phoneNumber.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 block">Email Address (Optional)</label>
                <div className="relative">
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
                  />
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                </div>
                {errors.email && <p className="text-xs text-red-500 font-semibold">{errors.email.message}</p>}
              </div>

              {/* Number of People */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-400">Number of People</span>
                  <span className="text-brand-cyan">Max booking limit: {maxLimit}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={selectedCount <= 1}
                    onClick={() => setValue('numberOfPeople', Math.max(1, selectedCount - 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-base font-extrabold">{selectedCount}</span>
                  <button
                    type="button"
                    disabled={selectedCount >= maxLimit}
                    onClick={() => setValue('numberOfPeople', Math.min(maxLimit, selectedCount + 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                  <span className="text-xs text-slate-500 font-medium">
                    (Total: ₹{offer.offerPrice * selectedCount})
                  </span>
                </div>
              </div>

              {/* Special Note */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 block">Special Request / Note</label>
                <div className="relative">
                  <textarea
                    {...register('specialNote')}
                    rows={2}
                    placeholder="Any specific instruction or query..."
                    className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 resize-none"
                  />
                  <FileText className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Terms Warning */}
              <p className="text-[10px] text-slate-500 font-medium leading-relaxed text-center">
                By submitting this booking, you agree to comply with the terms and conditions outlined by this business.
              </p>

              {/* Action Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-extrabold shadow-lg shadow-purple-500/10 hover:opacity-95 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    <span>Processing reservation...</span>
                  </>
                ) : (
                  <span>Book Now • ₹{offer.offerPrice * selectedCount}</span>
                )}
              </button>

            </form>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
