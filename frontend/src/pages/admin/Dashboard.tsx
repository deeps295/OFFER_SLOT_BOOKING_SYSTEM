import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import { bookingService } from '../../services/bookingService';
import { DashboardSummary, Booking } from '../../types';
import { StatsCard } from '../../components/StatsCard';
import { BookingTrendsChart, StatusBreakdownChart } from '../../components/Charts';
import { DataTable } from '../../components/DataTable';
import { DashboardSkeleton } from '../../components/Skeleton';
import { useToast } from '../../hooks/useToast';
import { 
  Tag, 
  BookOpen, 
  Calendar, 
  Percent, 
  Plus, 
  ExternalLink, 
  RefreshCw,
  TrendingUp,
  UserCheck
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  // const navigate = useNavigate();
  const toast = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await bookingService.updateBookingStatus(id, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      fetchDashboardData(); // Refresh metrics and lists
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update booking status.');
    }
  };

  const handleExportCsv = async () => {
    try {
      toast.info('Compiling CSV report...');
      await bookingService.exportBookingsCsv();
      toast.success('Bookings list exported successfully!');
    } catch (err) {
      console.error(err);
      toast.error('CSV compilation failed.');
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!summary) return null;

  // Columns for Recent Bookings list
  const recentBookingsColumns = [
    { key: 'bookingReference', label: 'Reference' },
    { key: 'customerName', label: 'Customer' },
    { 
      key: 'slotDate', 
      label: 'Date/Time',
      render: (_: any, row: Booking) => (
        <span>
          {new Date(row.slotDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })} ({row.slotTimeRange})
        </span>
      )
    },
    { key: 'numberOfPeople', label: 'Seats' },
    { 
      key: 'status', 
      label: 'Status',
      render: (val: string) => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
          val === 'Confirmed' 
            ? 'bg-cyan-500/10 text-cyan-500' 
            : val === 'Completed'
              ? 'bg-emerald-500/10 text-emerald-500'
              : val === 'Cancelled'
                ? 'bg-red-500/10 text-red-500'
                : 'bg-amber-500/10 text-amber-500'
        }`}>
          {val}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Quick Actions',
      render: (_: any, row: Booking) => (
        <div className="flex items-center gap-2">
          {row.status === 'Confirmed' && (
            <>
              <button
                onClick={() => handleStatusUpdate(row.id, 'Completed')}
                className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase"
              >
                Complete
              </button>
              <button
                onClick={() => handleStatusUpdate(row.id, 'Cancelled')}
                className="px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold text-[10px] uppercase"
              >
                Cancel
              </button>
            </>
          )}
          {row.status === 'Pending' && (
            <button
              onClick={() => handleStatusUpdate(row.id, 'Confirmed')}
              className="px-2 py-1 rounded bg-brand-purple hover:bg-brand-violet text-white font-bold text-[10px] uppercase"
            >
              Confirm
            </button>
          )}
          {row.status === 'Completed' && (
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-0.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Done
            </span>
          )}
          {row.status === 'Cancelled' && (
            <span className="text-[10px] text-slate-500 font-medium">No actions</span>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      
      {/* Dashboard Top Intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            Dashboard Summary
            <button onClick={fetchDashboardData} className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </h1>
          <p className="text-xs text-slate-400 font-semibold">Real-time status updates, slot capacities, and visitor conversion rates.</p>
        </div>

        {/* Quick Actions Panel */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/offers/create"
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-extrabold text-xs shadow-md shadow-purple-500/10 hover:scale-102 transition-transform"
          >
            <Plus className="w-4 h-4" />
            <span>Create Offer</span>
          </Link>
          <button
            onClick={handleExportCsv}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Export Bookings</span>
          </button>
        </div>
      </div>

      {/* Grid: 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Offers"
          value={`${summary.activeOffers} / ${summary.totalOffers}`}
          icon={Tag}
          colorClass="text-brand-purple"
          bgGlowClass="glow-purple"
        />
        <StatsCard
          title="Total Bookings"
          value={summary.totalBookings}
          icon={BookOpen}
          trend={{ value: 12.5, isPositive: true }}
          colorClass="text-brand-cyan"
          bgGlowClass="glow-cyan"
        />
        <StatsCard
          title="Capacity Occupancy"
          value={`${summary.bookedSeats} / ${summary.totalCapacity}`}
          icon={Calendar}
          colorClass="text-brand-violet"
          bgGlowClass="glow-purple"
        />
        <StatsCard
          title="Conversion Rate"
          value={`${summary.conversionRate}%`}
          icon={Percent}
          colorClass="text-brand-cyan"
          bgGlowClass="glow-cyan"
        />
      </div>

      {/* Grid: Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-brand-purple" />
              Booking Volume Trends
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Last 7 Days</span>
          </div>
          <BookingTrendsChart data={summary.bookingTrends} />
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold">Reservations Status Breakdown</h3>
          <StatusBreakdownChart data={summary.statusBreakdowns} />
        </div>
      </div>

      {/* Grid: Recent Bookings list */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold">Recent Reservations</h3>
          <Link 
            to="/admin/bookings" 
            className="text-xs font-bold text-brand-purple dark:text-brand-cyan hover:underline flex items-center gap-0.5"
          >
            Manage All <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <DataTable
          columns={recentBookingsColumns}
          data={summary.recentBookings}
          loading={loading}
        />
      </div>

    </div>
  );
};
