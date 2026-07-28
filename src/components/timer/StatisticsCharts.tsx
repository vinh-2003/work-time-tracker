import { useMemo } from 'react';
import dayjs from 'dayjs';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { ActivityCalendar } from 'react-activity-calendar';
import type { Shift } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { Card, CardContent } from '../ui/Card';

interface Props {
  shifts: Shift[];
  filter: 'week' | 'month' | 'all';
}

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function StatisticsCharts({ shifts, filter }: Props) {
  // 1. Dữ liệu cho BarChart (Theo thứ trong tuần)
  const barData = useMemo(() => {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const data = days.map(d => ({ name: d, hours: 0 }));
    
    shifts.forEach(shift => {
      const dayIndex = dayjs(shift.startTime).day();
      data[dayIndex].hours += shift.durationMinutes / 60;
    });

    // Format to 1 decimal
    return data.map(d => ({ ...d, hours: Math.round(d.hours * 10) / 10 }));
  }, [shifts]);

  // 2. Dữ liệu cho Activity Calendar
  const activityData = useMemo(() => {
    if (shifts.length === 0) return [];
    
    const dayMap: Record<string, number> = {};
    shifts.forEach(shift => {
      const date = dayjs(shift.startTime).format('YYYY-MM-DD');
      dayMap[date] = (dayMap[date] || 0) + (shift.durationMinutes / 60);
    });

    // Find min and max for scaling levels
    const values = Object.values(dayMap);
    if (values.length === 0) return [];
    
    const maxHours = Math.max(...values);
    
    // Fill in a full year of data just to make calendar look right
    // Or just map the days we have and let the library handle the timeline
    return Object.keys(dayMap).map(date => {
      const hours = dayMap[date];
      let level = 0;
      if (hours > 0) level = 1;
      if (hours > maxHours * 0.3) level = 2;
      if (hours > maxHours * 0.6) level = 3;
      if (hours > maxHours * 0.8) level = 4;
      
      return {
        date,
        count: Math.round(hours),
        level,
      };
    }).sort((a, b) => a.date.localeCompare(b.date));
  }, [shifts]);

  // 3. Dữ liệu cho PieChart (Theo Ghi chú)
  const pieData = useMemo(() => {
    const noteMap: Record<string, number> = {};
    shifts.forEach(shift => {
      const note = shift.note?.trim() || 'Không ghi chú';
      noteMap[note] = (noteMap[note] || 0) + shift.totalAmount;
    });

    const sorted = Object.keys(noteMap).map(key => ({
      name: key,
      value: noteMap[key]
    })).sort((a, b) => b.value - a.value);

    // Get top 4, rest is 'Khác'
    if (sorted.length > 5) {
      const top4 = sorted.slice(0, 4);
      const others = sorted.slice(4).reduce((acc, curr) => acc + curr.value, 0);
      top4.push({ name: 'Khác', value: others });
      return top4;
    }
    
    return sorted;
  }, [shifts]);

  if (shifts.length === 0) return null;

  return (
    <div className="space-y-6 mb-8 fade-in">
      {/* Activity Heatmap */}
      {filter !== 'week' && (
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground/80">
              {filter === 'month' ? 'Tần suất làm việc (Tháng này)' : 'Tần suất làm việc (1 năm qua)'}
            </h3>
            <div className="overflow-x-auto pb-2 flex justify-center">
              <ActivityCalendar 
                data={activityData.length > 0 ? activityData : [{ date: dayjs().format('YYYY-MM-DD'), count: 0, level: 0 }]}
                theme={{
                  light: ['#f1f5f9', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
                  dark: ['#1e293b', '#0369a1', '#0284c7', '#0ea5e9', '#38bdf8'],
                }}
                labels={{
                  months: ['Thg1', 'Thg2', 'Thg3', 'Thg4', 'Thg5', 'Thg6', 'Thg7', 'Thg8', 'Thg9', 'Thg10', 'Thg11', 'Thg12'],
                  weekdays: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
                  totalCount: '{{count}} giờ làm việc',
                  legend: { less: 'Ít', more: 'Nhiều' }
                }}
                blockSize={12}
                blockMargin={4}
                fontSize={12}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bar Chart */}
        <Card>
          <CardContent className="p-4 h-[250px]">
            <h3 className="text-sm font-semibold mb-4 text-foreground/80">Thời gian làm (Giờ)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 15 }}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} tick={{ dy: 5 }} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value} giờ`, 'Thời gian']}
                />
                <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardContent className="p-4 h-[250px] flex flex-col">
            <h3 className="text-sm font-semibold mb-2 text-foreground/80">Thu nhập theo Ghi chú</h3>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any) => [formatCurrency(value) + ' đ', 'Thu nhập']}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
