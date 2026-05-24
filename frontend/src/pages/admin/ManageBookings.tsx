import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Search, RefreshCw, Download, Filter, X,
  ChevronDown, CheckCircle, XCircle, Clock, User,
  Phone, Mail, Calendar, Users, MessageSquare, Eye,
  TrendingUp, AlertCircle
} from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { Booking } from '../../types';
import { useToast } from '../../hooks/useToast';
import { DataTable } from '../../components/DataTable';
import { ConfirmationModal } from '../../components/ConfirmationModal';

const STATUS_CONFIG: Record<string, { cls: string; icon: React.ReactNode }> = {
  Confirmed: { cls: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', icon: <CheckCircle className="w-3 h-3" /> },
  Completed: { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: <CheckCircle className="w-3 h-3" /> },
  Pending: { cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: <Clock className="w-3 h-3" /> },
  Cancelled: { cls: 'bg-red-500/10 text-red-400 border-red-500/20', icon: <XCircle className="w-3 h-3" /> },
  'No Show': { cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20', icon: <AlertCircle className="w-3 h-3" /> },
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['Pending'];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${config.cls}`}>
      {config.icon}{status}
    </span>
  );
};

const DetailRow: React.FC<{ icon: React.ReactNode; label: string; value: string | number }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
    <span className="text-brand-purple mt-0.5 shrink-0">{icon}</span>
    <div>
      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">{value}</p>
    </div>
  </div>
);

export const ManageBookings: React.FC = () => {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [viewBooking, setViewBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getBookings();
      setBookings(data);
    } catch {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      await bookingService.updateBookingStatus(id, newStatus);
      toast.success(`Booking marked as ${newStatus}.`);
      if (viewBooking?.id === id) {
        setViewBooking(prev => prev ? { ...prev, status: newStatus as any } : null);
      }
      fetchBookings();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Status update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    await handleStatusChange(cancelTarget.id, 'Cancelled');
    setCancelTarget(null);
  };

  const handleExport = async () => {
    toast.info('Preparing CSV export…');
    try {
      await bookingService.exportBookingsCsv();
      toast.success('Bookings exported successfully!');
    } catch {
      toast.error('Export failed.');
    }
  };

  const statuses = ['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled', 'No Show'];

  const filtered = bookings.filter((b) => {
    const matchSearch = !search || [b.customerName, b.bookingReference, b.phoneNumber, b.email, b.offerTitle]
      .some(f => f?.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = filterStatus === 'All' || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statSummary = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'Confirmed').length,
    completed: bookings.filter(b => b.status === 'Completed').length,
    cancelled: bookings.filter(b => b.status === 'Cancelled').length,
    revenue: bookings
      .filter(b => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.offerPrice * b.numberOfPeople, 0),
  };

  const columns = [
    {
      key: 'bookingReference', label: 'Reference',
      render: (val: string) => (
        <span className="font-mono font-bold text-xs text-brand-cyan">{val}</span>
      )
    },
    {
      key: 'customerName', label: 'Customer',
      render: (_: any, row: Booking) => (
        <div>
          <p className="font-semibold text-xs text-slate-800 dark:text-slate-100">{row.customerName}</p>
          <p className="text-[10px] text-slate-400">{row.phoneNumber}</p>
        </div>
      )
    },
    {
      key: 'offerTitle', label: 'Offer',
      render: (val: string) => (
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-1 max-w-[140px]">{val}</p>
      )
    },
    {
      key: 'slotDate', label: 'Slot',
      render: (_: any, row: Booking) => (
        <div className="text-xs">
          <p className="font-semibold">{new Date(row.slotDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
          <p className="text-slate-400 text-[10px]">{row.slotTimeRange}</p>
        </div>
      )
    },
    {
      key: 'numberOfPeople', label: 'Seats',
      render: (val: number) => (
        <span className="flex items-center gap-1 text-xs font-bold">
          <Users className="w-3 h-3 text-brand-purple" />{val}
        </span>
      )
    },
    {
      key: 'offerPrice', label: 'Amount',
      render: (_: any, row: Booking) => (
        <span className="text-xs font-bold text-emerald-400">
          ₹{(row.offerPrice * row.numberOfPeople).toLocaleString('en-IN')}
        </span>
      )
    },
    {
      key: 'status', label: 'Status',
      render: (val: string) => <StatusBadge status={val} />
    },
    {
      key: 'actions', label: 'Actions',
      render: (_: any, row: Booking) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewBooking(row)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors"
            title="View Details"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          {row.status === 'Pending' && (
            <button
              onClick={() => handleStatusChange(row.id, 'Confirmed')}
              disabled={updatingId === row.id}
              className="px-2 py-1 text-[10px] font-bold rounded-lg bg-brand-purple text-white hover:bg-brand-violet transition-colors disabled:opacity-50"
            >
              Confirm
            </button>
          )}
          {row.status === 'Confirmed' && (
            <button
              onClick={() => handleStatusChange(row.id, 'Completed')}
              disabled={updatingId === row.id}
              className="px-2 py-1 text-[10px] font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors disabled:opacity-50"
            >
              Complete
            </button>
          )}
          {(row.status === 'Pending' || row.status === 'Confirmed') && (
            <button
              onClick={() => setCancelTarget(row)}
              className="px-2 py-1 text-[10px] font-bold rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
            >
              Cancel
            </button>
          )}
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
            <BookOpen className="w-7 h-7 text-brand-purple" />
            Manage Bookings
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Track, manage, and update all customer reservations in real-time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchBookings} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-sm hover:bg-slate-800 transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total', value: statSummary.total, cls: 'text-slate-700 dark:text-slate-200' },
          { label: 'Confirmed', value: statSummary.confirmed, cls: 'text-cyan-400' },
          { label: 'Completed', value: statSummary.completed, cls: 'text-emerald-400' },
          { label: 'Cancelled', value: statSummary.cancelled, cls: 'text-red-400' },
          { label: 'Revenue', value: `₹${statSummary.revenue.toLocaleString('en-IN')}`, cls: 'text-brand-purple' },
        ].map((s) => (
          <div key={s.label} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{s.label}</p>
            <p className={`text-lg font-black mt-0.5 ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, reference, phone or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/30"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-3 pr-8 py-2.5 text-sm font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 appearance-none cursor-pointer"
          >
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <span className="flex items-center text-[11px] text-slate-400 font-medium px-1">
          <Filter className="w-3 h-3 mr-1" />{filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      {/* Booking Detail Drawer */}
      <AnimatePresence>
        {viewBooking && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setViewBooking(null)}
          >
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-md bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-y-auto"
            >
              <div className="sticky top-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between z-10">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Booking Details</p>
                  <p className="font-mono font-black text-brand-cyan text-lg">{viewBooking.bookingReference}</p>
                </div>
                <button onClick={() => setViewBooking(null)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Status Banner */}
                <div className={`flex items-center justify-between p-4 rounded-2xl border ${STATUS_CONFIG[viewBooking.status]?.cls || ''}`}>
                  <div className="flex items-center gap-2">
                    {STATUS_CONFIG[viewBooking.status]?.icon}
                    <span className="font-black text-sm uppercase tracking-wide">{viewBooking.status}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(viewBooking.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Customer</p>
                  <DetailRow icon={<User className="w-4 h-4" />} label="Name" value={viewBooking.customerName} />
                  <DetailRow icon={<Phone className="w-4 h-4" />} label="Phone" value={viewBooking.phoneNumber} />
                  {viewBooking.email && <DetailRow icon={<Mail className="w-4 h-4" />} label="Email" value={viewBooking.email} />}
                </div>

                {/* Booking Info */}
                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Reservation</p>
                  <DetailRow icon={<BookOpen className="w-4 h-4" />} label="Offer" value={viewBooking.offerTitle} />
                  <DetailRow icon={<Calendar className="w-4 h-4" />} label="Slot Date" value={new Date(viewBooking.slotDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })} />
                  <DetailRow icon={<Clock className="w-4 h-4" />} label="Time" value={viewBooking.slotTimeRange} />
                  <DetailRow icon={<Users className="w-4 h-4" />} label="People" value={viewBooking.numberOfPeople} />
                  <DetailRow icon={<TrendingUp className="w-4 h-4" />} label="Amount" value={`₹${(viewBooking.offerPrice * viewBooking.numberOfPeople).toLocaleString('en-IN')}`} />
                </div>

                {/* Special Note */}
                {viewBooking.specialNote && (
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4">
                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> Special Note
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{viewBooking.specialNote}"</p>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  {viewBooking.status === 'Pending' && (
                    <button
                      onClick={() => handleStatusChange(viewBooking.id, 'Confirmed')}
                      className="w-full py-3 rounded-xl bg-brand-purple text-white font-bold text-sm hover:bg-brand-violet transition-colors"
                    >
                      ✓ Confirm Booking
                    </button>
                  )}
                  {viewBooking.status === 'Confirmed' && (
                    <button
                      onClick={() => handleStatusChange(viewBooking.id, 'Completed')}
                      className="w-full py-3 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition-colors"
                    >
                      ✓ Mark as Completed
                    </button>
                  )}
                  {(viewBooking.status === 'Pending' || viewBooking.status === 'Confirmed') && (
                    <button
                      onClick={() => { setCancelTarget(viewBooking); setViewBooking(null); }}
                      className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm hover:bg-red-500/20 transition-colors"
                    >
                      ✕ Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation */}
      <ConfirmationModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingReference} for ${cancelTarget?.customerName}? The slot capacity will be released.`}
        confirmText="Yes, Cancel Booking"
        confirmClassName="bg-red-500 hover:bg-red-600 text-white"
      />
    </div>
  );
};
