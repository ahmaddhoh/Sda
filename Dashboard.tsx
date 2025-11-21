import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FileText, TrendingDown, AlertOctagon, CheckCircle2 } from 'lucide-react';

const healthData = [
  { month: 'يناير', health: 85 },
  { month: 'فبراير', health: 82 },
  { month: 'مارس', health: 80 },
  { month: 'أبريل', health: 78 },
  { month: 'مايو', health: 75 },
  { month: 'يونيو', health: 72 },
];

const defectData = [
  { name: 'شروخ', count: 12 },
  { name: 'صدأ', count: 5 },
  { name: 'تعشيش', count: 3 },
  { name: 'رطوبة', count: 8 },
];

export const Dashboard: React.FC = () => {
  return (
    <div className="pb-24 space-y-6">
      <h1 className="text-2xl font-black text-gray-800 px-2">لوحة التحكم الهندسية</h1>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-bold mb-2">
             <TrendingDown size={16} className="text-red-500" />
             <span>مؤشر الصحة</span>
          </div>
          <div className="text-3xl font-black text-gray-800">72%</div>
          <div className="text-xs text-red-500 mt-1 font-medium">⬇️ انخفاض 5% هذا الشهر</div>
        </div>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
           <div className="flex items-center gap-2 text-gray-500 text-xs font-bold mb-2">
             <AlertOctagon size={16} className="text-orange-500" />
             <span>إصلاحات عاجلة</span>
          </div>
          <div className="text-3xl font-black text-gray-800">3</div>
          <div className="text-xs text-gray-400 mt-1">تتطلب انتباه فوري</div>
        </div>
      </div>

      {/* Health Trend Chart */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 h-64">
        <h3 className="text-sm font-bold text-gray-700 mb-4">اتجاه صحة المنشأة (6 أشهر)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={healthData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} hide />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }}
            />
            <Line type="monotone" dataKey="health" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Defects Chart */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 h-64">
        <h3 className="text-sm font-bold text-gray-700 mb-4">توزيع العيوب المكتشفة</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={defectData}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
             <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
             <YAxis hide />
             <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
             <Bar dataKey="count" fill="#64748b" radius={[4, 4, 0, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Reports List */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-sm font-bold text-gray-700">التقارير السابقة</h3>
           <button className="text-blue-600 text-xs font-bold">عرض الكل</button>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800">تقرير عمود C{i}</div>
                  <div className="text-[10px] text-gray-500">12 مارس 2024 • 10:30 ص</div>
                </div>
              </div>
              <span className="text-green-600 bg-green-100 px-2 py-1 rounded text-xs font-bold">مكتمل</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};