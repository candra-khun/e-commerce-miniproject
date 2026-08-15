"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

interface SalesChartProps {
  data: { date: string; total: number }[];
}

export default function SalesChart({ data }: SalesChartProps) {
  // Format tanggal untuk tampilan yang lebih cantik
  const formattedData = data.map(item => {
    const d = new Date(item.date);
    return {
      ...item,
      displayDate: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" })
    };
  });

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mb-8">
      <h3 className="text-lg font-bold text-gray-900 mb-6">Tren Penjualan</h3>
      
      {formattedData.length > 0 ? (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis 
                dataKey="displayDate" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#6b7280', fontSize: 12}}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#6b7280', fontSize: 12}}
                tickFormatter={(value) => `Rp ${value / 1000}k`}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                formatter={(value: any) => [`Rp ${Number(value).toLocaleString("id-ID")}`, "Penjualan"]}
                labelStyle={{ fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}
                cursor={{ fill: '#f3f4f6', radius: 8 }}
              />
              <Bar 
                dataKey="total" 
                fill="#4f46e5" 
                radius={[8, 8, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-[300px] w-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          Belum ada data penjualan yang sukses.
        </div>
      )}
    </div>
  );
}
