import React, { useEffect, useState } from 'react';
import { Search, Activity } from 'lucide-react';

interface AnalysisViewProps {
  image: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ image }) => {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('جاري معالجة الصورة...');

  useEffect(() => {
    // Faster progress bar
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + 2; // Increased increment for speed
      });
    }, 30); // Reduced interval time

    // Faster stages
    const s1 = setTimeout(() => setStage('تحليل أبعاد الصورة...'), 400);
    const s2 = setTimeout(() => setStage('المسح بحثاً عن الشروخ...'), 1000);
    const s3 = setTimeout(() => setStage('فحص علامات الصدأ...'), 1800);
    const s4 = setTimeout(() => setStage('إنشاء التقرير الهندسي...'), 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(s4);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 space-y-8">
      <div className="relative w-64 h-64 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
        <img src={image} alt="Analyzing" className="w-full h-full object-cover opacity-60 filter grayscale" />
        <div className="absolute inset-0 bg-blue-900/20" />
        {/* Scanning Line */}
        <div className="absolute left-0 right-0 h-1 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)] z-10 animate-scan" />
        
        {/* HUD Elements */}
        <div className="absolute top-2 left-2 text-xs font-mono text-green-400">REC [●]</div>
        <div className="absolute bottom-2 right-2 text-xs font-mono text-green-400">FAST-SCAN</div>
        <Search className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/50 w-16 h-16 animate-pulse" />
      </div>

      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-between text-sm font-bold text-gray-600">
          <span>{stage}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex items-center gap-3">
          <Activity className="text-blue-600 animate-bounce" size={20} />
          <p className="text-xs text-blue-800">
            جاري المعالجة السريعة باستخدام خوارزميات ACI المتطورة...
          </p>
        </div>
      </div>
    </div>
  );
};