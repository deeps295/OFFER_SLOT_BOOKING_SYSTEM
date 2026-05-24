import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { BookingTrend, StatusBreakdown } from '../types';

interface TrendsChartProps {
  data: BookingTrend[];
}

interface BreakdownChartProps {
  data: StatusBreakdown[];
}

export const BookingTrendsChart: React.FC<TrendsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="date" 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              fontSize: '11px',
              color: '#f8fafc',
            }}
          />
          <Area 
            type="monotone" 
            dataKey="bookingsCount" 
            name="Bookings"
            stroke="#8B5CF6" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorBookings)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Colors matching: Confirmed, Completed, Cancelled, Pending, No Show
const STATUS_COLORS: { [key: string]: string } = {
  Confirmed: '#06B6D4', // Cyan
  Completed: '#10B981', // Emerald
  Cancelled: '#EF4444', // Red
  Pending: '#F59E0B',   // Amber
  'No Show': '#64748B'  // Slate
};

export const StatusBreakdownChart: React.FC<BreakdownChartProps> = ({ data }) => {
  // If no data, render placeholder
  const chartData = data.length > 0 ? data : [
    { status: 'Confirmed', count: 1 },
    { status: 'Completed', count: 1 }
  ];

  return (
    <div className="w-full h-80 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="count"
            nameKey="status"
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={STATUS_COLORS[entry.status] || '#8B5CF6'} 
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              fontSize: '11px',
              color: '#f8fafc',
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
