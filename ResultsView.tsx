import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { Wrench, Calendar, Download, MessageSquareText, Loader2, ShieldCheck, FileText } from 'lucide-react';

interface ResultsViewProps {
  result: AnalysisResult;
  onReset: () => void;
  onDiscuss: (result: AnalysisResult) => void;
}

// Declare html2pdf globally as it's loaded via CDN
declare const html2pdf: any;

export const ResultsView: React.FC<ResultsViewProps> = ({ result, onReset, onDiscuss }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const getSeverityColor = (level: number) => {
    if (level <= 2) return 'bg-green-500';
    if (level === 3) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getSeverityText = (level: number) => {
    if (level <= 2) return 'منخفضة';
    if (level === 3) return 'متوسطة';
    return 'عالية الخطورة';
  };

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    const element = document.getElementById('report-content');
    
    if (!element) return;

    const opt = {
      margin: 0,
      filename: `Concrete-Report-${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        scrollY: 0,
        windowWidth: 794, // Force desktop width for A4
        width: 794 
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    setTimeout(() => {
      if (html2pdf) {
        html2pdf().set(opt).from(element).save().then(() => {
          setIsDownloading(false);
        }).catch((err: any) => {
          console.error("PDF Generation Error:", err);
          alert("حدث خطأ أثناء إنشاء ملف PDF");
          setIsDownloading(false);
        });
      } else {
        alert('مكتبة التحميل غير جاهزة');
        setIsDownloading(false);
      }
    }, 100);
  };

  return (
    <div className="pb-24 space-y-6 animate-fadeIn">
      
      {/* 
        Report Container Wrapper
        1. visible on screen (scaled down via transform if needed for mobile, but here we just let it flow)
        2. Fixed width for PDF generation to ensure consistency across devices
      */}
      <div className="overflow-x-auto md:overflow-visible">
        {/* This container creates a fixed context for the PDF generation */}
        <div className="min-w-[794px] md:min-w-0"> 
          <div 
            id="report-content" 
            className="bg-white p-10 rounded-xl shadow-sm border border-gray-200 text-right mx-auto relative"
            style={{ width: '794px', minHeight: '1123px' }} // Strict A4 pixel dimensions (approx 96dpi)
          >
            
            {/* Watermark */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] flex items-center justify-center overflow-hidden z-0">
              <ShieldCheck size={400} />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                {/* Report Header */}
                <div className="flex justify-between items-end border-b-4 border-blue-600 pb-6 mb-8">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900 flex items-center gap-3 mb-2">
                      <ShieldCheck className="text-blue-600" size={40} />
                      Concrete Doctor
                    </h1>
                    <p className="text-gray-600 font-bold">تقرير الفحص والتقييم الإنشائي</p>
                  </div>
                  <div className="text-left opacity-80">
                    <div className="text-xs text-gray-500 font-mono uppercase">Report Reference</div>
                    <div className="text-lg font-bold font-mono text-gray-800">#{Date.now().toString().slice(-8)}</div>
                    <div className="text-sm text-gray-600 mt-1">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                </div>

                {/* Diagnosis Section */}
                <div className="mb-8 bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold text-blue-900">{result.diagnosis}</h2>
                    <span className={`px-4 py-1.5 rounded-full text-white font-bold text-sm shadow-sm ${getSeverityColor(result.severity)}`}>
                      مؤشر الصحة: {result.healthIndex}%
                    </span>
                  </div>
                  
                  <p className="text-gray-800 leading-loose text-base text-justify whitespace-pre-line">
                    {result.diagnosisDetail}
                  </p>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="text-center p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
                    <span className="block text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">درجة الخطورة</span>
                    <span className={`text-xl font-black ${result.severity > 3 ? 'text-red-600' : 'text-gray-800'}`}>
                      {getSeverityText(result.severity)} ({result.severity}/5)
                    </span>
                  </div>
                  <div className="text-center p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
                    <span className="block text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">العمر المتبقي</span>
                    <span className="text-xl font-black text-gray-800">{result.estimatedLife}</span>
                  </div>
                  <div className="text-center p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
                    <span className="block text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">عمق الشرخ المقدر</span>
                    <span className="text-xl font-black text-gray-800 font-mono">{result.technicalStats.crackDepth || 'N/A'}</span>
                  </div>
                </div>

                {/* Technical Analysis Table */}
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 border-b-2 border-gray-100 pb-2 flex items-center gap-2">
                    <FileText size={22} className="text-gray-700"/>
                    التحليل الفني (ACI Standards)
                  </h3>
                  <table className="w-full text-sm text-gray-700">
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 font-bold w-1/3 text-gray-500">حالة الصدأ (Corrosion)</td>
                        <td className="py-3 font-semibold text-gray-800">{result.technicalStats.corrosionLevel || 'غير محدد'}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 font-bold text-gray-500">المقاومة المقدرة (Est. Strength)</td>
                        <td className="py-3 font-semibold text-gray-800">{result.technicalStats.concreteStrengthEst || 'تتطلب اختبار إتلافي'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Repair Plan */}
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 border-b-2 border-gray-100 pb-2 flex items-center gap-2">
                    <Wrench size={22} className="text-blue-600"/>
                    توصيات العلاج والإصلاح
                  </h3>
                  <ul className="space-y-3">
                    {result.repairs.map((repair, idx) => (
                      <li key={idx} className="flex gap-4 items-start">
                        <span className="bg-blue-600 text-white rounded-lg w-6 h-6 flex items-center justify-center flex-shrink-0 text-sm font-bold mt-0.5 shadow-sm">
                          {idx + 1}
                        </span>
                        <span className="text-gray-800 font-medium text-sm leading-relaxed">{repair}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Maintenance Plan */}
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 border-b-2 border-gray-100 pb-2 flex items-center gap-2">
                    <Calendar size={22} className="text-green-600"/>
                    خطة الصيانة الدورية
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="bg-red-50 p-3 rounded-lg border-r-4 border-red-500">
                      <div className="text-xs font-bold text-red-600 mb-1">إجراءات فورية (خلال أسبوع)</div>
                      <div className="text-sm text-gray-800">{result.maintenancePlan.immediate.join('، ')}</div>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg border-r-4 border-yellow-500">
                      <div className="text-xs font-bold text-yellow-600 mb-1">إجراءات قصيرة المدى (شهر)</div>
                      <div className="text-sm text-gray-800">{result.maintenancePlan.shortTerm.join('، ')}</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg border-r-4 border-green-500">
                      <div className="text-xs font-bold text-green-600 mb-1">صيانة وقائية (سنوية)</div>
                      <div className="text-sm text-gray-800">{result.maintenancePlan.longTerm.join('، ')}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-6 border-t-2 border-gray-100 mt-auto">
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <div className="max-w-[60%]">
                    <p className="font-bold mb-1 text-gray-500">إخلاء مسؤولية قانونية:</p>
                    تم إنشاء هذا التقرير باستخدام تقنيات الذكاء الاصطناعي المتقدمة. 
                    هذا التقرير لا يغني عن الزيارة الميدانية من قبل مهندس إنشائي مرخص.
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-blue-600">Concrete Doctor App</p>
                    <p>AI Powered Structural Analysis</p>
                    <p>© {new Date().getFullYear()} All Rights Reserved</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto px-4">
        <button 
          onClick={() => onDiscuss(result)}
          className="col-span-1 md:col-span-2 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
        >
          <MessageSquareText size={20} />
          ناقش الحالة مع المساعد الهندسي
        </button>

        <button 
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="flex-1 bg-blue-50 text-blue-600 py-4 rounded-xl font-bold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 border border-blue-100"
        >
          {isDownloading ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
          تحميل التقرير (PDF)
        </button>

        <button 
          onClick={onReset}
          className="flex-1 bg-gray-800 text-white py-4 rounded-xl font-bold hover:bg-gray-900 transition-colors"
        >
          إجراء فحص جديد
        </button>
      </div>
    </div>
  );
};