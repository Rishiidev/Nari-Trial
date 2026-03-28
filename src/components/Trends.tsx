import React, { useMemo } from 'react';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { format, parseISO, differenceInDays } from 'date-fns';
import { CycleEntry } from '../lib/db';
import { motion } from 'motion/react';
import { BarChart as BarChartIcon } from 'lucide-react';

interface TrendsProps {
  entries: CycleEntry[];
}

export const Trends: React.FC<TrendsProps> = ({ entries }) => {
  const cycleData = useMemo(() => {
    const periodStarts = entries
      .filter(e => e.type === 'period_start')
      .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());

    if (periodStarts.length < 2) return [];

    const data = [];
    for (let i = 0; i < periodStarts.length - 1; i++) {
      const start = parseISO(periodStarts[i].date);
      const nextStart = parseISO(periodStarts[i + 1].date);
      const length = differenceInDays(nextStart, start);
      data.push({
        month: format(start, 'MMM'),
        length,
      });
    }
    return data.slice(-6); // Last 6 cycles
  }, [entries]);

  const symptomData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      e.symptoms.forEach(s => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [entries]);

  const moodData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      e.moods.forEach(m => {
        counts[m] = (counts[m] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [entries]);

  if (entries.length < 5) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto text-brand-300">
          <BarChartIcon size={40} />
        </div>
        <h2 className="text-2xl font-serif text-brand-900">Not enough data</h2>
        <p className="text-brand-400 text-sm">
          Keep logging your cycles to see trends and patterns over time.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 pb-32">
      <header>
        <h1 className="text-3xl font-serif text-brand-900">Trends</h1>
        <p className="text-brand-400 text-sm">Your cycle patterns at a glance</p>
      </header>

      {/* Cycle Length Chart */}
      <section className="bg-white p-6 rounded-[32px] shadow-sm border border-brand-50 space-y-4">
        <h3 className="text-lg font-serif text-brand-800">Cycle Length</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={cycleData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#a54231' }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#a54231' }} 
              />
              <Tooltip 
                cursor={{ fill: '#fdf8f6' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
              />
              <Bar dataKey="length" fill="#d96d52" radius={[8, 8, 0, 0]} />
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Symptom Frequency */}
      <section className="bg-white p-6 rounded-[32px] shadow-sm border border-brand-50 space-y-4">
        <h3 className="text-lg font-serif text-brand-800">Common Symptoms</h3>
        <div className="space-y-3">
          {symptomData.map((item, idx) => (
            <div key={item.name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-brand-700">{item.name}</span>
                <span className="text-brand-400">{item.count} times</span>
              </div>
              <div className="h-2 bg-brand-50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(item.count / symptomData[0].count) * 100}%` }}
                  className="h-full bg-brand-300 rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mood Frequency */}
      <section className="bg-white p-6 rounded-[32px] shadow-sm border border-brand-50 space-y-4">
        <h3 className="text-lg font-serif text-brand-800">Mood Patterns</h3>
        <div className="flex flex-wrap gap-2">
          {moodData.map((item) => (
            <div 
              key={item.name} 
              className="px-4 py-2 bg-brand-50 rounded-2xl border border-brand-100 flex items-center gap-2"
            >
              <span className="text-sm font-medium text-brand-700">{item.name}</span>
              <span className="text-xs text-brand-400 bg-white px-2 py-0.5 rounded-full">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
