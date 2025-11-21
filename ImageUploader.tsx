import React, { useRef } from 'react';
import { Camera, Upload, ScanLine } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onImageSelect(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (isCamera: boolean) => {
    if (fileInputRef.current) {
      if (isCamera) {
        fileInputRef.current.setAttribute('capture', 'environment');
      } else {
        fileInputRef.current.removeAttribute('capture');
      }
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      <button
        onClick={() => triggerFileInput(true)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white p-6 rounded-2xl shadow-lg flex items-center justify-between group transition-all transform active:scale-95"
      >
        <div className="flex flex-col items-start">
          <span className="text-lg font-bold">مسح خرسانة جديد</span>
          <span className="text-blue-100 text-sm opacity-90">استخدام الكاميرا للتحليل الفوري</span>
        </div>
        <div className="bg-white/20 p-3 rounded-full group-hover:bg-white/30 transition-colors">
          <Camera size={32} />
        </div>
      </button>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => triggerFileInput(false)}
          className="bg-white border border-gray-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 shadow-sm transition-colors"
        >
          <Upload size={24} className="text-gray-500" />
          <span className="font-semibold">رفع من المعرض</span>
        </button>
        
        <button
          disabled
          className="bg-gray-100 border border-gray-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 cursor-not-allowed"
        >
          <ScanLine size={24} />
          <span className="font-semibold">فيديو مباشر (قريباً)</span>
        </button>
      </div>
      
      <p className="text-xs text-center text-gray-400 mt-4">
        يدعم التحليل: الشروخ، التعشيش، الصدأ، التمليح
      </p>
    </div>
  );
};