
import React, { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, 
  BarChart, Bar, Cell 
} from 'recharts';
import { MOCK_HISTORICAL_DATA, COLORS } from '../constants';

const HistoryPanel: React.FC = () => {
  const [range, setRange] = useState('7d');

  return (
    <div className="space-y-4 pb-4">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Historical Trends</h3>
        <div className="flex bg-gray-800/50 rounded-lg p-0.5 border border-gray-700">
          {['24h', '7d', '30d'].map(r => (
            <button 
              key={r}
              onClick={() => setRange(r)}
              className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${range === r ? 'bg-emerald-500 text-white' : 'text-gray-500'}`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Environmental Trends Line Chart */}
      <div className="bg-[#161b22] rounded-3xl p-5 border border-gray-800/50 shadow-xl">
        <h4 className="text-xs font-bold text-gray-300 mb-4 flex items-center gap-2">
          <i className="fa-solid fa-chart-line text-cyan-500"></i>
          Climate & Metrics Trend
        </h4>
        <div className="w-full h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_HISTORICAL_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 10 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 10 }} 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '12px', color: '#fff' }}
                itemStyle={{ fontSize: '10px' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              <Line 
                type="monotone" 
                dataKey="humidity" 
                stroke={COLORS.secondary} 
                strokeWidth={2} 
                dot={{ r: 3, fill: COLORS.secondary }} 
                activeDot={{ r: 5 }}
                name="Humidity (%)"
              />
              <Line 
                type="monotone" 
                dataKey="windSpeed" 
                stroke={COLORS.primary} 
                strokeWidth={2} 
                dot={{ r: 3, fill: COLORS.primary }} 
                activeDot={{ r: 5 }}
                name="Wind (km/h)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pest Activity Spectrum Bar Chart */}
      <div className="bg-[#161b22] rounded-3xl p-5 border border-gray-800/50 shadow-xl">
        <h4 className="text-xs font-bold text-gray-300 mb-4 flex items-center gap-2">
          <i className="fa-solid fa-bug text-amber-500"></i>
          Historical Pest Signal Intensity
        </h4>
        <div className="w-full h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_HISTORICAL_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 10 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 10 }} 
              />
              <Tooltip 
                cursor={{ fill: '#ffffff10' }}
                contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '12px', color: '#fff' }}
              />
              <Bar dataKey="pestActivity" name="Spectral Activity" radius={[4, 4, 0, 0]}>
                {MOCK_HISTORICAL_DATA.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.pestActivity > 25 ? COLORS.warning : COLORS.primary} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[9px] text-gray-500 mt-3 italic text-center">
          Signals above 25% indicate potential infestation triggers.
        </p>
      </div>
    </div>
  );
};

export default HistoryPanel;
