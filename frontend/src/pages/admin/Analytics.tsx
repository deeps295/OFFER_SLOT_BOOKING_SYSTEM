import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, Users, Calendar, Target,
  Zap, RefreshCw, ArrowUpRight, ArrowDownRight, Tag,
  BookOpen, Percent, DollarSign, Clock, Award
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { bookingService } from '../../services/bookingService';
import { offerService } from '../../services/offerService';
import { DashboardSummary, Booking, Offer } from '../../types';
import { useToast } from '../../hooks/useToast';

const CHART_COLORS = ['#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const MetricCard: React.FC<{
  title: string; value: string | number; icon: React.ReactNode;
  trend?: number; sub?: string; color?: string;
}> = ({ title, value, icon, trend, sub, color = 'text-brand-purple' }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -2 }}
    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{title}</p>
        <p className={`text-2xl font-black mt-1 ${color}`}>{value}</p>
        {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
      <div className={`p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 ${color}`}>
        {icon}
      </div>
    </div>
    {typeof trend !== 'undefined' && (
      <div className={`flex items-center gap-1 mt-3 text-xs font-bold ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {trend >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
        {Math.abs(trend)}% vs last week
      </div>
    )}
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card-dark rounded-xl px-3 py-2 text-xs border border-white/10 shadow-xl">
        <p className="font-bold text-slate-200 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const Analytics: React.FC = () => {
  const toast = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRange, setActiveRange] = useState<'7d' | '30d'>('7d');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sumData, bookData, offData] = await Promise.all([
        dashboardService.getSummary(),
        bookingService.getBookings(),
        offerService.getOffers(),
      ]);
      setSummary(sumData);
      setBookings(bookData);
      setOffers(offData);
    } catch {
      toast.error('Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Calculate category breakdown from offers + bookings
  const categoryBreakdown = React.useMemo(() => {
    const map: Record<string, { bookings: number; revenue: number }> = {};
    bookings.forEach((b) => {
      const offer = offers.find(o => o.id === b.offerId);
      const cat = offer?.category || 'Other';
      if (!map[cat]) map[cat] = { bookings: 0, revenue: 0 };
      map[cat].bookings++;
      map[cat].revenue += b.offerPrice * b.numberOfPeople;
    });
    return Object.entries(map).map(([name, data]) => ({ name, ...data }));
  }, [bookings, offers]);

  // Top performing offers
  const topOffers = React.useMemo(() => {
    const map: Record<string, { title: string; count: number; revenue: number }> = {};
    bookings.forEach((b) => {
      if (!map[b.offerId]) map[b.offerId] = { title: b.offerTitle, count: 0, revenue: 0 };
      map[b.offerId].count++;
      map[b.offerId].revenue += b.offerPrice * b.numberOfPeople;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [bookings]);

  // Hourly distribution
  const hourlyData = React.useMemo(() => {
    const hours: Record<number, number> = {};
    for (let h = 6; h <= 22; h++) hours[h] = 0;
    bookings.forEach((b) => {
      const h = parseInt(b.slotTimeRange.split(':')[0]);
      if (hours[h] !== undefined) hours[h]++;
    });
    return Object.entries(hours).map(([h, count]) => ({
      hour: `${h}:00`,
      bookings: count,
    }));
  }, [bookings]);

  const totalRevenue = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.offerPrice * b.numberOfPeople, 0);

  const avgBookingValue = bookings.length > 0 ? Math.round(totalRevenue / bookings.length) : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 rounded-xl skeleton-shimmer" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-2xl skeleton-shimmer" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl skeleton-shimmer" />
          <div className="h-72 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-brand-purple" />
            Detailed Analytics
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Deep insights into your offer performance, revenue, and customer trends.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            {(['7d', '30d'] as const).map(r => (
              <button
                key={r}
                onClick={() => setActiveRange(r)}
                className={`px-3 py-2 text-xs font-bold transition-colors ${
                  activeRange === r
                    ? 'bg-brand-purple text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
              </button>
            ))}
          </div>
          <button onClick={fetchData} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          icon={<DollarSign className="w-4 h-4" />} trend={14.2} color="text-emerald-400"
          sub={`${bookings.filter(b => b.status !== 'Cancelled').length} paid bookings`}
        />
        <MetricCard
          title="Avg Booking Value" value={`₹${avgBookingValue.toLocaleString('en-IN')}`}
          icon={<TrendingUp className="w-4 h-4" />} trend={5.8} color="text-brand-cyan"
          sub="per transaction"
        />
        <MetricCard
          title="Conversion Rate" value={`${summary.conversionRate}%`}
          icon={<Percent className="w-4 h-4" />} trend={-2.1} color="text-brand-purple"
          sub={`${summary.bookedSeats} / ${summary.totalCapacity} seats`}
        />
        <MetricCard
          title="Active Offers" value={`${summary.activeOffers} / ${summary.totalOffers}`}
          icon={<Tag className="w-4 h-4" />} color="text-amber-400"
          sub={`${offers.filter(o => o.status === 'Draft').length} drafts pending`}
        />
      </div>

      {/* Charts Row 1: Booking Trends + Category Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-purple" /> Booking Volume
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Last 7 Days</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={summary.bookingTrends} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone" dataKey="bookingsCount" name="Bookings"
                stroke="#7C3AED" strokeWidth={2.5} fill="url(#colorBookings)" dot={{ fill: '#7C3AED', r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-purple" /> Booking Status
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={summary.statusBreakdowns}
                dataKey="count"
                nameKey="status"
                cx="50%" cy="50%"
                innerRadius={40} outerRadius={70}
                paddingAngle={3}
              >
                {summary.statusBreakdowns.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5">
            {summary.statusBreakdowns.map((item, i) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{item.status}</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200">{item.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2: Category Revenue + Hourly Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Revenue */}
        {categoryBreakdown.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Target className="w-4 h-4 text-brand-purple" /> Revenue by Category
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryBreakdown} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue (₹)" radius={[4, 4, 0, 0]}>
                  {categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Hourly Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-purple" /> Peak Booking Hours
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748B' }} interval={2} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="bookings" name="Bookings" fill="#06B6D4" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Top Performing Offers Table */}
      {topOffers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <Award className="w-4 h-4 text-brand-purple" /> Top Performing Offers
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left py-2.5 px-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Rank</th>
                  <th className="text-left py-2.5 px-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Offer</th>
                  <th className="text-right py-2.5 px-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bookings</th>
                  <th className="text-right py-2.5 px-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topOffers.map((offer, index) => (
                  <tr key={index} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                        index === 0 ? 'bg-amber-400/20 text-amber-400' :
                        index === 1 ? 'bg-slate-300/20 text-slate-400' :
                        index === 2 ? 'bg-orange-400/20 text-orange-400' :
                        'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 max-w-[200px]">{offer.title}</p>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="font-bold text-brand-cyan">{offer.count}</span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="font-bold text-emerald-400">₹{offer.revenue.toLocaleString('en-IN')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Insights Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: <Zap className="w-4 h-4" />,
            title: 'Peak Performance',
            desc: summary.conversionRate > 50
              ? `Excellent! Your ${summary.conversionRate}% occupancy rate is above the industry average.`
              : `Your occupancy is at ${summary.conversionRate}%. Try adding more time slots to boost availability.`,
            color: 'text-amber-400',
            bg: 'bg-amber-500/5 border-amber-500/20',
          },
          {
            icon: <Users className="w-4 h-4" />,
            title: 'Today\'s Bookings',
            desc: `${summary.todayBookings} new reservation${summary.todayBookings !== 1 ? 's' : ''} today. ${summary.todayBookings > 0 ? 'Great engagement!' : 'Promote your offers to drive bookings.'}`,
            color: 'text-brand-cyan',
            bg: 'bg-cyan-500/5 border-cyan-500/20',
          },
          {
            icon: <Calendar className="w-4 h-4" />,
            title: 'Slot Availability',
            desc: `${summary.availableSeats} seats still available across your active slots. ${summary.availableSeats < 5 ? 'Almost full — consider adding new slots.' : 'Good capacity remaining.'}`,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/5 border-emerald-500/20',
          },
        ].map((insight) => (
          <motion.div
            key={insight.title}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border space-y-2 ${insight.bg}`}
          >
            <div className={`flex items-center gap-2 ${insight.color}`}>
              {insight.icon}
              <span className="text-xs font-black">{insight.title}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{insight.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
