
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { COLORS } from '../constants';
import { SpectrumDataPoint } from '../types';

interface SpectrumChartProps {
  data: SpectrumDataPoint[];
}

const SpectrumChart: React.FC<SpectrumChartProps> = ({ data }) => {
  return (
    <div className="w-full h-48 mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorAmplitude" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
          <XAxis 
            dataKey="frequency" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#6b7280', fontSize: 10 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#6b7280', fontSize: 10 }} 
            domain={[0, 60]}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: COLORS.primary }}
          />
          <Area 
            type="monotone" 
            dataKey="amplitude" 
            stroke={COLORS.primary} 
            fillOpacity={1} 
            fill="url(#colorAmplitude)" 
            strokeWidth={2}
            isAnimationActive={true}
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-6 mt-2 text-xs font-medium">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.primary }}></div>
          <span className="text-emerald-400">Pest Repel Zone</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.secondary }}></div>
          <span className="text-cyan-400">Growth Stim Zone</span>
        </div>
      </div>
    </div>
  );
};

export default SpectrumChart;
