
import React from 'react';
import { Moon, Sun, Hexagon, Bell, ShieldCheck, Search } from 'lucide-react';
import { Theme, ViewState } from '../types';

interface MobileHeaderProps {
  theme: Theme;
  toggleTheme: () => void;
  setView: (view: ViewState) => void;
  isAdmin?: boolean;
  onSearch?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ theme, toggleTheme, setView, isAdmin, onSearch }) => {
  return (
    <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-300 w-full">
      <div 
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => setView('DASHBOARD')}
      >
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none">
           <Hexagon fill="currentColor" size={18} />
        </div>
        <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">YIC</span>
      </div>
      
      <div className="flex items-center gap-1">
        <button 
            onClick={onSearch}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            aria-label="Search"
        >
            <Search size={20} />
        </button>
        {isAdmin && (
            <button 
                onClick={() => setView('ADMIN')}
                className="p-2 rounded-full text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 transition-colors"
                aria-label="Admin Portal"
            >
                <ShieldCheck size={20} />
            </button>
        )}
        <button 
            onClick={() => setView('NOTIFICATIONS')}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors relative"
            aria-label="Notifications"
        >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>
        <button 
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Dark Mode"
        >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>
    </div>
  );
};
