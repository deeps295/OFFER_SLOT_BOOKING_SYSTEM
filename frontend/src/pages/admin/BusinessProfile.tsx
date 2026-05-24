import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Store, Save, Loader2, MapPin, Phone, Mail, Clock,
  Building2, Camera, CheckCircle, AlertCircle, Globe
} from 'lucide-react';
import { businessService } from '../../services/businessService';
import { Business } from '../../types';
import { useToast } from '../../hooks/useToast';

const businessSchema = z.object({
  Name: z.string().min(2, 'Business name must be at least 2 characters'),
  BusinessType: z.enum(['Restaurant', 'Gym', 'Salon', 'Clinic', 'Coaching', 'Turf', 'Other']),
  OwnerName: z.string().min(2, 'Owner name required'),
  PhoneNumber: z.string().min(7, 'Valid phone number required'),
  Email: z.string().email('Invalid email address'),
  Address: z.string().min(5, 'Address required'),
  City: z.string().min(2, 'City required'),
  LogoUrl: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  OpeningTime: z.string().min(1, 'Opening time required'),
  ClosingTime: z.string().min(1, 'Closing time required'),
});

type BusinessFormData = z.infer<typeof businessSchema>;

const BUSINESS_TYPES = ['Restaurant', 'Gym', 'Salon', 'Clinic', 'Coaching', 'Turf', 'Other'] as const;

const TYPE_ICONS: Record<string, string> = {
  Restaurant: '🍽️', Gym: '💪', Salon: '💇', Clinic: '🏥',
  Coaching: '📚', Turf: '⚽', Other: '🏢',
};

export const BusinessProfile: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [, setBusiness] = useState<Business | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');

  const { register, handleSubmit, reset, watch, formState: { errors, isDirty } } = useForm<BusinessFormData>({
    resolver: zodResolver(businessSchema),
  });

  const watchedLogo = watch('LogoUrl');
  const watchedType = watch('BusinessType');

  useEffect(() => {
    setLogoPreview(watchedLogo || '');
  }, [watchedLogo]);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const data = await businessService.getProfile();
        setBusiness(data);
        reset({
          Name: data.name,
          BusinessType: data.businessType as any,
          OwnerName: data.ownerName,
          PhoneNumber: data.phoneNumber,
          Email: data.email,
          Address: data.address,
          City: data.city,
          LogoUrl: data.logoUrl || '',
          OpeningTime: data.openingTime,
          ClosingTime: data.closingTime,
        });
        setLogoPreview(data.logoUrl || '');
      } catch {
        toast.error('Failed to load business profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchBusiness();
  }, []);

  const onSubmit = async (data: BusinessFormData) => {
    setSaving(true);
    try {
      await businessService.updateProfile(data);
      toast.success('Business profile updated successfully!');
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const InputField: React.FC<{
    label: string; name: keyof BusinessFormData; placeholder?: string;
    type?: string; icon?: React.ReactNode; hint?: string;
  }> = ({ label, name, placeholder, type = 'text', icon, hint }) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
        {icon && <span className="text-brand-purple">{icon}</span>}
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        {...register(name as any)}
        className={`w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
          errors[name] ? 'border-red-500/50 focus:ring-red-500/20' : 'border-slate-200 dark:border-slate-700 focus:ring-brand-purple/30 focus:border-brand-purple/50'
        }`}
      />
      {hint && !errors[name] && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
      {errors[name] && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[name]?.message}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 rounded-xl skeleton-shimmer" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 rounded-2xl skeleton-shimmer" />
          <div className="lg:col-span-2 h-96 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            <Store className="w-7 h-7 text-brand-purple" />
            Business Profile
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Configure your business details — these appear on your public listing.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || !isDirty}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all ${
            savedSuccess
              ? 'bg-emerald-500 text-white shadow-emerald-500/20'
              : isDirty
                ? 'bg-gradient-to-r from-brand-purple to-brand-violet text-white shadow-purple-500/20 hover:scale-105'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
          }`}
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
          ) : savedSuccess ? (
            <><CheckCircle className="w-4 h-4" /> Saved!</>
          ) : (
            <><Save className="w-4 h-4" /> Save Profile</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Logo + Type Card */}
        <div className="space-y-5">
          {/* Logo Preview */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Camera className="w-4 h-4 text-brand-purple" /> Business Logo
            </h3>

            <div className="flex flex-col items-center gap-4">
              <div className="w-28 h-28 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo Preview"
                    className="w-full h-full object-cover"
                    onError={() => setLogoPreview('')}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-slate-400">
                    <Building2 className="w-8 h-8" />
                    <span className="text-[10px] font-medium">No Logo</span>
                  </div>
                )}
              </div>

              <div className="w-full">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Logo URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/logo.jpg"
                  {...register('LogoUrl')}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/30"
                />
                {errors.LogoUrl && <p className="text-red-400 text-[11px] mt-1">{errors.LogoUrl.message}</p>}
              </div>
            </div>
          </motion.div>

          {/* Business Type */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Building2 className="w-4 h-4 text-brand-purple" /> Business Type
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {BUSINESS_TYPES.map((type) => {
                const isSelected = watchedType === type;
                return (
                  <label
                    key={type}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl cursor-pointer border transition-all ${
                      isSelected
                        ? 'bg-brand-purple/10 border-brand-purple/50 text-brand-purple dark:text-brand-violet'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-brand-purple/30'
                    }`}
                  >
                    <input type="radio" value={type} {...register('BusinessType')} className="sr-only" />
                    <span className="text-xl">{TYPE_ICONS[type]}</span>
                    <span className="text-[10px] font-bold">{type}</span>
                  </label>
                );
              })}
            </div>
            {errors.BusinessType && <p className="text-red-400 text-[11px]">{errors.BusinessType.message}</p>}
          </motion.div>
        </div>

        {/* Right: Main form fields */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5"
        >
          <h3 className="text-sm font-extrabold border-b border-slate-100 dark:border-slate-800 pb-3">
            Business Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <InputField
              label="Business Name" name="Name"
              placeholder="e.g. Pulse Fitness Arena"
              icon={<Store className="w-3.5 h-3.5" />}
            />
            <InputField
              label="Owner Name" name="OwnerName"
              placeholder="e.g. John Doe"
              icon={<Store className="w-3.5 h-3.5" />}
            />
            <InputField
              label="Phone Number" name="PhoneNumber" type="tel"
              placeholder="+91 98765 43210"
              icon={<Phone className="w-3.5 h-3.5" />}
            />
            <InputField
              label="Email Address" name="Email" type="email"
              placeholder="info@business.com"
              icon={<Mail className="w-3.5 h-3.5" />}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-purple" /> Address
            </label>
            <input
              type="text"
              placeholder="e.g. 102, Active Health Boulevard, Near Central Park"
              {...register('Address')}
              className={`w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                errors.Address ? 'border-red-500/50 focus:ring-red-500/20' : 'border-slate-200 dark:border-slate-700 focus:ring-brand-purple/30'
              }`}
            />
            {errors.Address && <p className="text-red-400 text-[11px] mt-1">{errors.Address.message}</p>}
          </div>

          <InputField
            label="City" name="City"
            placeholder="e.g. Mumbai"
            icon={<Globe className="w-3.5 h-3.5" />}
          />

          <div className="grid grid-cols-2 gap-5 border-t border-slate-100 dark:border-slate-800 pt-5">
            <InputField
              label="Opening Time" name="OpeningTime" type="time"
              icon={<Clock className="w-3.5 h-3.5" />}
            />
            <InputField
              label="Closing Time" name="ClosingTime" type="time"
              icon={<Clock className="w-3.5 h-3.5" />}
            />
          </div>

          {/* Info Banner */}
          <div className="p-4 rounded-2xl bg-brand-purple/5 border border-brand-purple/20 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-brand-purple mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-brand-purple">Public Visibility</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                Your business name, type, city and logo are displayed on the public booking portal. Keep this information accurate and up to date.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </form>
  );
};
