import React, { useState } from 'react';
import { AppView, AnalysisResult } from './types';
import { analyzeConcreteImage } from './services/geminiService';
import { Navbar } from './components/Navbar';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisView } from './components/AnalysisView';
import { ResultsView } from './components/ResultsView';
import { Dashboard } from './components/Dashboard';
import { ChatAssistant } from './components/ChatAssistant';
import { ShieldCheck, Info } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setView] = useState<AppView>(AppView.HOME);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [chatContext, setChatContext] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = async (base64: string) => {
    setSelectedImage(base64);
    setView(AppView.ANALYZE);
    setIsAnalyzing(true);
    setError(null);
    // Reset chat context when starting new analysis
    setChatContext(null);

    try {
      const result = await analyzeConcreteImage(base64);
      setAnalysisResult(result);
      setIsAnalyzing(false);
      setView(AppView.RESULTS);
    } catch (err) {
      console.error(err);
      setError('فشل التحليل. تأكد من أن الصورة واضحة لسطح خرساني وحاول مرة أخرى.');
      setIsAnalyzing(false);
      setView(AppView.HOME); // Go back home on error to retry
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setChatContext(null);
    setView(AppView.HOME);
  };

  const handleDiscussWithAssistant = (result: AnalysisResult) => {
    setChatContext(result);
    setView(AppView.CHAT);
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.HOME:
        return (
          <div className="space-y-8 pb-24 animate-fadeIn">
            {/* Hero Section */}
            <header className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="text-blue-600" size={28} />
                  <h1 className="text-2xl font-black text-gray-800">Concrete Doctor</h1>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
                  التشخيص الذكي لمشاكل الخرسانة. صور، حلل، واحصل على تقرير هندسي فوري بدقة 95%.
                </p>
              </div>
              <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-blue-50 rounded-full blur-2xl opacity-60"></div>
            </header>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-center gap-2 border border-red-100">
                <Info size={18} />
                {error}
              </div>
            )}

            {/* Main Action */}
            <section>
              <h2 className="text-lg font-bold text-gray-800 mb-4 px-2">ابدأ التشخيص</h2>
              <ImageUploader onImageSelect={handleImageSelect} />
            </section>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3 px-2">
              <div className="bg-white p-3 rounded-xl border border-gray-100 text-center shadow-sm">
                <div className="text-xl font-black text-blue-600">95%</div>
                <div className="text-[10px] text-gray-400 mt-1">دقة التحليل</div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-100 text-center shadow-sm">
                <div className="text-xl font-black text-green-600">&lt;30s</div>
                <div className="text-[10px] text-gray-400 mt-1">سرعة المعالجة</div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-100 text-center shadow-sm">
                <div className="text-xl font-black text-purple-600">ACI</div>
                <div className="text-[10px] text-gray-400 mt-1">معايير دولية</div>
              </div>
            </div>
          </div>
        );

      case AppView.ANALYZE:
        return selectedImage ? <AnalysisView image={selectedImage} /> : null;

      case AppView.RESULTS:
        return analysisResult ? (
          <ResultsView 
            result={analysisResult} 
            onReset={resetAnalysis} 
            onDiscuss={handleDiscussWithAssistant}
          />
        ) : null;

      case AppView.DASHBOARD:
        return <Dashboard />;
      
      case AppView.CHAT:
        return <ChatAssistant initialContext={chatContext} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 text-gray-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      <main className="max-w-lg mx-auto min-h-screen p-4 md:pt-20 relative">
        {renderContent()}
      </main>
      <Navbar currentView={currentView} setView={setView} />
      
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-gray-200/40 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default App;