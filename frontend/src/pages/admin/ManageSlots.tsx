import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CalendarDays, Plus, Edit2, Trash2, RefreshCw, X,
  Clock, CheckCircle, XCircle, AlertCircle, Filter,
  ChevronDown, Save, Loader2
} from 'lucide-react';
import { slotService } from '../../services/slotService';
import { offerService } from '../../services/offerService';
import { OfferSlot, Offer } from '../../types';
import { useToast } from '../../hooks/useToast';
import { DataTable } from '../../components/DataTable';
import { ConfirmationModal } from '../../components/ConfirmationModal';

const slotSchema = z.object({
  OfferId: z.string().min(1, 'Please select an offer'),
  SlotDate: z.string().min(1, 'Date is required'),
  StartTime: z.string().min(1, 'Start time is required'),
  EndTime: z.string().min(1, 'End time is required'),
  Capacity: z.number({ invalid_type_error: 'Capacity must be a number' }).min(1, 'Min 1').max(500),
  Status: z.string().optional(),
});

type SlotFormData = z.infer<typeof slotSchema>;

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    Available: { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: <CheckCircle className="w-3 h-3" /> },
    Full: { cls: 'bg-red-500/10 text-red-400 border-red-500/20', icon: <XCircle className="w-3 h-3" /> },
    Closed: { cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20', icon: <XCircle className="w-3 h-3" /> },
    Expired: { cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: <AlertCircle className="w-3 h-3" /> },
    Cancelled: { cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20', icon: <XCircle className="w-3 h-3" /> },
  };
  const config = map[status] || map['Closed'];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${config.cls}`}>
      {config.icon}{status}
    </span>
  );
};

export const ManageSlots: React.FC = () => {
  const toast = useToast();
  const [slots, setSlots] = useState<OfferSlot[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterOfferId, setFilterOfferId] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState<OfferSlot | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OfferSlot | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<SlotFormData>({
    resolver: zodResolver(slotSchema),
    defaultValues: { Capacity: 10 },
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [slotsData, offersData] = await Promise.all([
        slotService.getSlots(),
        offerService.getOffers(),
      ]);
      setSlots(slotsData);
      setOffers(offersData);
    } catch {
      toast.error('Failed to load slots data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditingSlot(null);
    reset({ Capacity: 10, SlotDate: '', StartTime: '', EndTime: '', OfferId: '', Status: 'Available' });
    setShowModal(true);
  };

  const openEdit = (slot: OfferSlot) => {
    setEditingSlot(slot);
    setValue('OfferId', slot.offerId);
    setValue('SlotDate', slot.slotDate);
    setValue('StartTime', slot.startTime);
    setValue('EndTime', slot.endTime);
    setValue('Capacity', slot.capacity);
    setValue('Status', slot.status);
    setShowModal(true);
  };

  const onSubmit = async (data: SlotFormData) => {
    setSubmitting(true);
    try {
      if (editingSlot) {
        await slotService.updateSlot(editingSlot.id, {
          SlotDate: data.SlotDate,
          StartTime: data.StartTime,
          EndTime: data.EndTime,
          Capacity: data.Capacity,
          Status: data.Status || 'Available',
        });
        toast.success('Slot updated successfully!');
      } else {
        await slotService.createSlot({
          OfferId: data.OfferId,
          SlotDate: data.SlotDate,
          StartTime: data.StartTime,
          EndTime: data.EndTime,
          Capacity: data.Capacity,
        });
        toast.success('New slot created!');
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await slotService.deleteSlot(deleteTarget.id);
      toast.success('Slot deleted.');
      setDeleteTarget(null);
      fetchData();
    } catch {
      toast.error('Failed to delete slot.');
    }
  };

  const statuses = ['All', 'Available', 'Full', 'Closed', 'Expired', 'Cancelled'];

  const filteredSlots = slots.filter((s) => {
    const statusOk = filterStatus === 'All' || s.status === filterStatus;
    const offerOk = filterOfferId === 'All' || s.offerId === filterOfferId;
    return statusOk && offerOk;
  });

  const columns = [
    {
      key: 'offerTitle', label: 'Offer',
      render: (_: any, row: OfferSlot) => {
        const offer = offers.find(o => o.id === row.offerId);
        return (
          <div>
            <p className="font-semibold text-xs text-slate-800 dark:text-slate-100 line-clamp-1">{row.offerTitle || offer?.title || '—'}</p>
            <p className="text-[10px] text-slate-400">{offer?.category}</p>
          </div>
        );
      }
    },
    {
      key: 'slotDate', label: 'Date',
      render: (val: string) => (
        <span className="text-xs font-medium">
          {new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      )
    },
    {
      key: 'startTime', label: 'Time Slot',
      render: (_: any, row: OfferSlot) => (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-brand-cyan">
          <Clock className="w-3 h-3" />{row.startTime} – {row.endTime}
        </span>
      )
    },
    {
      key: 'capacity', label: 'Capacity',
      render: (_: any, row: OfferSlot) => {
        const pct = Math.round((row.bookedCount / row.capacity) * 100);
        return (
          <div className="flex flex-col gap-1 min-w-[80px]">
            <span className="text-xs font-bold">{row.bookedCount} / {row.capacity}</span>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'status', label: 'Status',
      render: (val: string) => <StatusBadge status={val} />
    },
    {
      key: 'actions', label: 'Actions',
      render: (_: any, row: OfferSlot) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeleteTarget(row)}
            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-brand-purple" />
            Manage Slots
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Schedule time slots for your active offers. {slots.length} total slots.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-bold text-sm shadow-md shadow-purple-500/20 hover:scale-105 transition-transform"
          >
            <Plus className="w-4 h-4" /> Add Slot
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Slots', value: slots.length, cls: 'text-brand-purple' },
          { label: 'Available', value: slots.filter(s => s.status === 'Available').length, cls: 'text-emerald-400' },
          { label: 'Full', value: slots.filter(s => s.status === 'Full').length, cls: 'text-red-400' },
          { label: 'Total Capacity', value: slots.reduce((a, s) => a + s.capacity, 0), cls: 'text-brand-cyan' },
        ].map((card) => (
          <div key={card.label} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">{card.label}</p>
            <p className={`text-2xl font-black mt-1 ${card.cls}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-3 pr-8 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 appearance-none cursor-pointer"
          >
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={filterOfferId}
            onChange={(e) => setFilterOfferId(e.target.value)}
            className="pl-3 pr-8 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 appearance-none cursor-pointer max-w-[220px]"
          >
            <option value="All">All Offers</option>
            {offers.map(o => <option key={o.id} value={o.id}>{o.title}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        {(filterStatus !== 'All' || filterOfferId !== 'All') && (
          <button
            onClick={() => { setFilterStatus('All'); setFilterOfferId('All'); }}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <X className="w-3 h-3" /> Clear Filters
          </button>
        )}
        <span className="ml-auto flex items-center text-[11px] text-slate-400 font-medium">
          <Filter className="w-3 h-3 mr-1" /> {filteredSlots.length} result{filteredSlots.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <DataTable columns={columns} data={filteredSlots} loading={loading} />
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">{editingSlot ? 'Edit Slot' : 'Create New Slot'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Offer Select */}
                {!editingSlot && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Offer *</label>
                    <div className="relative">
                      <select
                        {...register('OfferId')}
                        className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 appearance-none"
                      >
                        <option value="">Select an offer…</option>
                        {offers.filter(o => o.status === 'Active' || o.status === 'Draft').map(o => (
                          <option key={o.id} value={o.id}>{o.title}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                    {errors.OfferId && <p className="text-red-400 text-xs mt-1">{errors.OfferId.message}</p>}
                  </div>
                )}

                {/* Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Slot Date *</label>
                  <input
                    type="date"
                    {...register('SlotDate')}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                  />
                  {errors.SlotDate && <p className="text-red-400 text-xs mt-1">{errors.SlotDate.message}</p>}
                </div>

                {/* Time Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Start Time *</label>
                    <input
                      type="time"
                      {...register('StartTime')}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                    />
                    {errors.StartTime && <p className="text-red-400 text-xs mt-1">{errors.StartTime.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">End Time *</label>
                    <input
                      type="time"
                      {...register('EndTime')}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                    />
                    {errors.EndTime && <p className="text-red-400 text-xs mt-1">{errors.EndTime.message}</p>}
                  </div>
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Capacity *</label>
                  <input
                    type="number"
                    min={1}
                    {...register('Capacity', { valueAsNumber: true })}
                    className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                  />
                  {errors.Capacity && <p className="text-red-400 text-xs mt-1">{errors.Capacity.message}</p>}
                </div>

                {/* Status (edit only) */}
                {editingSlot && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Status</label>
                    <div className="relative">
                      <select
                        {...register('Status')}
                        className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 appearance-none"
                      >
                        {['Available', 'Closed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-bold text-sm shadow-md shadow-purple-500/20 hover:scale-105 transition-transform disabled:opacity-60 disabled:scale-100"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {editingSlot ? 'Update Slot' : 'Create Slot'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Slot"
        message={`Are you sure you want to delete the slot on ${deleteTarget?.slotDate} (${deleteTarget?.startTime}–${deleteTarget?.endTime})? This action cannot be undone.`}
        confirmText="Delete Slot"
        confirmClassName="bg-red-500 hover:bg-red-600 text-white"
      />
    </div>
  );
};
