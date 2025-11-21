import React from 'react';
import { AppView } from '../types';
import { Home, Camera, Activity, MessageSquare, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: AppView.HOME, icon: Home, label: 'الرئيسية' },
    { id: AppView.ANALYZE, icon: Camera, label: 'فحص' },
    { id: AppView.DASHBOARD, icon: LayoutDashboard, label: 'لوحة التحكم' },
    { id: AppView.CHAT, icon: MessageSquare, label: 'المساعد' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50 shadow-lg md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="flex justify-around items-center h-16 max-w-4xl mx-auto px-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
              currentView === item.id
                ? 'text-blue-600 font-bold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <item.icon size={24} strokeWidth={currentView === item.id ? 2.5 : 2} />
            <span className="text-[10px] md:text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};