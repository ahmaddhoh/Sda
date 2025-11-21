import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, FileText, Image as ImageIcon, X } from 'lucide-react';
import { ChatMessage, AnalysisResult } from '../types';
import { chatWithAssistant } from '../services/geminiService';

interface ChatAssistantProps {
  initialContext?: AnalysisResult | null;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ initialContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: 'أهلاً بك مهندس! أنا مساعدك الذكي المتخصص في الخرسانة. يمكنك سؤالي أو إرسال صور للتحليل.',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasInitializedContext = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (initialContext && !hasInitializedContext.current) {
      hasInitializedContext.current = true;
      
      const contextMsg: ChatMessage = {
        id: 'context-' + Date.now(),
        role: 'model',
        text: `تم استلام تقرير الحالة: "${initialContext.diagnosis}". \nأنا جاهز للإجابة على أي استفسارات بخصوص المعالجة "${initialContext.repairs.join('، ')}" أو تفاصيل الصيانة.`,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, contextMsg]);
    }
  }, [initialContext]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || loading) return;

    const currentImage = selectedImage;
    const currentText = input;

    // Create User Message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: currentText + (currentImage ? ' [تم إرفاق صورة]' : ''),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImage(null);
    setLoading(true);

    // Prepare history
    let history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    // Inject context into history if needed (similar to previous logic)
    if (initialContext) {
      const contextString = `
      CONTEXT_FROM_REPORT:
      Diagnosis: ${initialContext.diagnosis}
      Details: ${initialContext.diagnosisDetail}
      `;
      history[history.length - 1].parts[0].text = contextString;
    }

    const responseText = await chatWithAssistant(
      history, 
      currentText || 'قم بتحليل هذه الصورة المرفقة', 
      currentImage || undefined
    );

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText || 'عذراً، لم أتمكن من فهم السؤال.',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-blue-600 p-4 text-white flex items-center gap-3 shadow-sm z-10">
        <div className="bg-white/20 p-2 rounded-full">
          <Bot size={24} />
        </div>
        <div className="flex-1">
          <h2 className="font-bold">المساعد الذكي</h2>
          <p className="text-xs text-blue-100 opacity-80">
            {initialContext ? 'جاري مناقشة التقرير الحالي' : 'متصل | يدعم الصور'}
          </p>
        </div>
        {initialContext && (
          <div className="bg-white/20 p-1.5 rounded-lg" title="ملف الحالة مرفق">
            <FileText size={18} />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tl-none'
                  : 'bg-white text-gray-800 rounded-tr-none border border-gray-100'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-white p-4 rounded-2xl rounded-tr-none flex gap-1 border border-gray-100 shadow-sm">
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-100 bg-white">
        {selectedImage && (
          <div className="mb-2 relative inline-block">
            <img src={selectedImage} alt="Selected" className="h-16 w-16 object-cover rounded-lg border border-gray-200" />
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-sm"
            >
              <X size={14} />
            </button>
          </div>
        )}
        
        <div className="flex gap-2 items-center">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageUpload}
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ImageIcon size={20} />
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={selectedImage ? "أضف تعليقاً على الصورة..." : "اكتب سؤالك هنا..."}
            className="flex-1 p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-gray-50"
          />
          
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-200"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};