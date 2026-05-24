import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { offerService } from '../../services/offerService';
import { useToast } from '../../hooks/useToast';
import { Loader2, ArrowLeft, Percent } from 'lucide-react';

const offerSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  originalPrice: z.number().min(1, 'Original price must be greater than 0'),
  offerPrice: z.number().min(1, 'Offer price must be greater than 0'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  capacity: z.number().min(1, 'Capacity must be at least 1'),
  maxBookingPerCustomer: z.number().min(1, 'Limit must be at least 1'),
  termsAndConditions: z.string().optional(),
  status: z.string().min(1, 'Status is required'),
}).refine((data) => data.offerPrice < data.originalPrice, {
  message: "Offer price must be less than original price",
  path: ["offerPrice"],
});

type OfferFormValues = z.infer<typeof offerSchema>;

export const CreateOffer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Gym',
      originalPrice: 100,
      offerPrice: 50,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '18:00',
      capacity: 10,
      maxBookingPerCustomer: 1,
      termsAndConditions: '',
      status: 'Draft',
    },
  });

  const originalPrice = watch('originalPrice') || 0;
  const offerPrice = watch('offerPrice') || 0;
  
  // Calculate discount dynamically for preview
  const calculatedDiscount = originalPrice > 0 && offerPrice < originalPrice
    ? Math.round(((originalPrice - offerPrice) / originalPrice) * 100)
    : 0;

  useEffect(() => {
    const fetchOfferForEditing = async () => {
      if (!isEditMode || !id) return;
      setLoadingDetails(true);
      try {
        const details = await offerService.getOfferById(id);
        setValue('title', details.title);
        setValue('description', details.description);
        setValue('category', details.category);
        setValue('originalPrice', details.originalPrice);
        setValue('offerPrice', details.offerPrice);
        setValue('startDate', details.startDate.split('T')[0]);
        setValue('endDate', details.endDate.split('T')[0]);
        setValue('startTime', details.startTime);
        setValue('endTime', details.endTime);
        setValue('capacity', details.capacity);
        setValue('maxBookingPerCustomer', details.maxBookingPerCustomer);
        setValue('termsAndConditions', details.termsAndConditions);
        setValue('status', details.status);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load offer details for editing.');
        navigate('/admin/offers');
      } finally {
        setLoadingDetails(false);
      }
    };
    fetchOfferForEditing();
  }, [id, isEditMode, navigate, setValue, toast]);

  const onSubmit = async (values: OfferFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        businessId: 'b1d8f36c-829d-47fb-ba9a-e274092bdf14',
        discountPercentage: calculatedDiscount,
        status: values.status as 'Active' | 'Draft' | 'Cancelled' | 'Expired' | 'Paused',
        termsAndConditions: values.termsAndConditions || '',
      };
      if (isEditMode && id) {
        await offerService.updateOffer(id, payload);
        toast.success('Offer successfully updated!');
      } else {
        await offerService.createOffer(payload);
        toast.success('New promotion created! Standard slot created automatically for tomorrow.');
      }
      navigate('/admin/offers');
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save offer configurations.');
    } finally {
      setSubmitting(false);
    }
  };

  const businessTypes = ['Gym', 'Salon', 'Restaurant', 'Clinic', 'Coaching', 'Turf', 'Other'];
  const statusOptions = ['Draft', 'Active', 'Paused', 'Expired', 'Cancelled'];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header back link */}
      <button 
        onClick={() => navigate('/admin/offers')}
        className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Back</span>
      </button>

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          {isEditMode ? 'Edit Promotion Offer' : 'Create New Exclusive Offer'}
        </h1>
        <p className="text-xs text-slate-400 font-semibold">
          Configure offer description, price discounts, slot capacities, and terms.
        </p>
      </div>

      {loadingDetails ? (
        <div className="p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-purple" />
          <p className="text-xs text-slate-400 mt-2 font-bold">Fetching promotional details...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900/40 shadow-xl space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Title */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Offer Title</label>
              <input
                {...register('title')}
                type="text"
                placeholder="e.g. Gym 7-Day Free Trial Pack"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
              {errors.title && <p className="text-xs text-red-500 font-semibold">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Description</label>
              <textarea
                {...register('description')}
                rows={3}
                placeholder="Provide details about what includes in this package..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 resize-none"
              />
              {errors.description && <p className="text-xs text-red-500 font-semibold">{errors.description.message}</p>}
            </div>

            {/* Category selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Business Category</label>
              <select
                {...register('category')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-750 dark:text-slate-200 font-medium"
              >
                {businessTypes.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-455 dark:text-slate-400">Initial Status</label>
              <select
                {...register('status')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-750 dark:text-slate-200 font-medium"
              >
                {statusOptions.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Original Price */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Original Price (₹)</label>
              <input
                {...register('originalPrice', { valueAsNumber: true })}
                type="number"
                placeholder="₹999"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
              {errors.originalPrice && <p className="text-xs text-red-500 font-semibold">{errors.originalPrice.message}</p>}
            </div>

            {/* Offer Price */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Offer Price (₹)</label>
              <div className="relative">
                <input
                  {...register('offerPrice', { valueAsNumber: true })}
                  type="number"
                  placeholder="₹199"
                  className="w-full px-4 py-2.5 pr-12 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
                />
                {calculatedDiscount > 0 && (
                  <span className="absolute right-3 top-3 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-extrabold flex items-center gap-0.5">
                    <Percent className="w-2.5 h-2.5" />
                    {calculatedDiscount}% off
                  </span>
                )}
              </div>
              {errors.offerPrice && <p className="text-xs text-red-500 font-semibold">{errors.offerPrice.message}</p>}
            </div>

            {/* Dates row */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Start Date</label>
              <input
                {...register('startDate')}
                type="date"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 font-semibold"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">End Date</label>
              <input
                {...register('endDate')}
                type="date"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 font-semibold"
              />
            </div>

            {/* Times row */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Start Time</label>
              <input
                {...register('startTime')}
                type="text"
                placeholder="e.g. 09:00"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">End Time</label>
              <input
                {...register('endTime')}
                type="text"
                placeholder="e.g. 18:00"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
            </div>

            {/* Capacities */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Default Slot Capacity</label>
              <input
                {...register('capacity', { valueAsNumber: true })}
                type="number"
                placeholder="e.g. 15"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
              {errors.capacity && <p className="text-xs text-red-500 font-semibold">{errors.capacity.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Max Bookings Per Guest</label>
              <input
                {...register('maxBookingPerCustomer', { valueAsNumber: true })}
                type="number"
                placeholder="e.g. 1"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
              {errors.maxBookingPerCustomer && <p className="text-xs text-red-500 font-semibold">{errors.maxBookingPerCustomer.message}</p>}
            </div>

            {/* Terms and conditions */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400">Terms and Conditions</label>
              <textarea
                {...register('termsAndConditions')}
                rows={3}
                placeholder="Enter each term on a new line (e.g. 1. Valid for first-timers only)..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200 resize-none font-medium text-xs leading-relaxed"
              />
            </div>

          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Action buttons */}
          <div className="flex justify-end gap-3.5">
            <button
              type="button"
              onClick={() => navigate('/admin/offers')}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-505 dark:text-slate-300 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white hover:opacity-95 font-extrabold text-xs shadow-md shadow-purple-500/10 flex items-center justify-center gap-1.5 transition-all"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving configurations...</span>
                </>
              ) : (
                <span>{isEditMode ? 'Update Offer' : 'Launch Offer'}</span>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
};
