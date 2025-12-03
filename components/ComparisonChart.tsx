import React, { memo } from 'react';
import { Product } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

interface ComparisonChartProps {
  products: Product[];
}

const ComparisonChart: React.FC<ComparisonChartProps> = memo(({ products }) => {
  if (!products || products.length === 0) return null;

  // Take top 8 products, ensuring we don't crowd the chart
  const data = products.slice(0, 8).map(p => ({
    name: p.store,
    fullProduct: p.name,
    price: p.price,
    currency: p.currency
  }));

  const minPrice = Math.min(...data.map(d => d.price));
  
  return (
    <div className="w-full h-[400px] p-8 flex flex-col glass-panel rounded-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
            <h3 className="text-base font-bold text-slate-900 uppercase tracking-tight font-display">Price Landscape</h3>
            <p className="text-xs text-slate-400 mt-0.5">Real-time comparison across retailers</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
             <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-indigo-500 shadow-sm shadow-indigo-200"></span> 
                Best Deal
             </div>
             <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-200"></span> 
                Market Rate
             </div>
        </div>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={48}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(203, 213, 225, 0.4)" />
            <XAxis 
                dataKey="name" 
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600, fontFamily: 'Inter' }} 
                axisLine={false} 
                tickLine={false}
                interval={0}
                tickMargin={16}
            />
            <YAxis 
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500, fontFamily: 'Inter' }} 
                axisLine={false} 
                tickLine={false}
                tickFormatter={(value) => `₹${value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}`} 
                domain={[0, 'auto']}
            />
            <Tooltip 
                cursor={{ fill: '#f1f5f9', opacity: 0.6 }}
                contentStyle={{ 
                    borderRadius: '16px', 
                    border: '1px solid rgba(255,255,255,0.6)', 
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)', 
                    padding: '12px 16px', 
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(4px)'
                }}
                formatter={(value: number) => [<span className="text-indigo-600 font-bold text-base">₹{value.toLocaleString('en-IN')}</span>, '']}
                labelStyle={{ color: '#0f172a', fontWeight: 700, marginBottom: '0.25rem', fontSize: '13px', fontFamily: 'Plus Jakarta Sans' }}
                itemStyle={{ color: '#64748b', fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}
                separator=""
            />
            <Bar dataKey="price" radius={[12, 12, 12, 12]}>
                {data.map((entry, index) => (
                <Cell 
                    key={`cell-${index}`} 
                    fill={entry.price === minPrice ? '#6366f1' : '#e2e8f0'} 
                    className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                />
                ))}
            </Bar>
            </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

export default ComparisonChart;