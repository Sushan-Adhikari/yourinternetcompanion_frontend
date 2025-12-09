
import React from 'react';
import { Home, Compass, MessageCircle, Calendar, User } from 'lucide-react';
import { ViewState } from '../types';

interface BottomNavProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isAdmin?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'DASHBOARD', icon: Home, label: 'Home' },
    { id: 'DISCOVER', icon: Compass, label: 'Circles' },
    { id: 'MESSAGES', icon: MessageCircle, label: 'Chat' },
    { id: 'EVENTS', icon: Calendar, label: 'Events' },
    { id: 'PROFILE', icon: User, label: 'Me' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-6 py-2 lg:hidden z-50 pb-safe transition-colors duration-300">
      <div className="flex justify-between items-center">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              className={`flex flex-col items-center gap-1 p-2 transition-all ${
                isActive ? 'text-indigo-600 dark:text-indigo-400 scale-105' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
