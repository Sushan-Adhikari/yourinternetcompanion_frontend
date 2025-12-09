
import React from 'react';
import { Home, Compass, MessageCircle, Calendar, User, LogOut, Hexagon, Moon, Sun, ShieldCheck, Bell, Settings, Search } from 'lucide-react';
import { ViewState, User as UserType, Theme } from '../types';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  user: UserType;
  onLogout: () => void;
  theme: Theme;
  toggleTheme: () => void;
  onSearch?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, user, onLogout, theme, toggleTheme, onSearch }) => {
  const navItems = [
    { id: 'DASHBOARD', icon: Home, label: 'Dashboard' },
    { id: 'DISCOVER', icon: Compass, label: 'Discover Circles' },
    { id: 'MESSAGES', icon: MessageCircle, label: 'Messages' },
    { id: 'EVENTS', icon: Calendar, label: 'Events & Meetups' },
    { id: 'NOTIFICATIONS', icon: Bell, label: 'Notifications', badge: true },
    { id: 'PROFILE', icon: User, label: 'My Profile' },
    { id: 'SETTINGS', icon: Settings, label: 'Settings' },
  ];

  if (user.isAdmin) {
    navItems.push({ id: 'ADMIN', icon: ShieldCheck, label: 'Admin Portal' });
  }

  // Mock Online Friends
  const onlineFriends = [
      { id: 'f1', name: 'Sarah Chen', avatar: 'https://picsum.photos/id/65/200/200' },
      { id: 'f2', name: 'Marcus Johnson', avatar: 'https://picsum.photos/id/91/200/200' },
  ];

  return (
    <div className="hidden lg:flex flex-col lg:w-20 xl:w-72 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 h-screen fixed left-0 top-0 z-40 transition-all duration-300 shadow-sm">
      <div 
        className="p-4 xl:p-8 flex items-center justify-center xl:justify-start gap-3 h-24 cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => setView('DASHBOARD')}
        title="Go to Dashboard"
      >
        <div className="min-w-[40px] w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none shrink-0">
           <Hexagon fill="currentColor" size={24} />
        </div>
        <h1 className="hidden xl:block text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-none">YourInternet<br/><span className="text-indigo-600 dark:text-indigo-400">Companion</span></h1>
      </div>

      <div className="px-2 xl:px-4 mb-2">
        <button 
            onClick={onSearch}
            className="w-full flex items-center justify-center xl:justify-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all group border border-transparent hover:border-indigo-100 dark:hover:border-slate-600"
            title="Search (Cmd+K)"
        >
            <Search size={22} className="shrink-0" />
            <span className="hidden xl:block text-sm font-medium">Search...</span>
            <span className="hidden xl:block text-xs bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 ml-auto">⌘K</span>
        </button>
      </div>

      <div className="flex-1 px-2 xl:px-4 space-y-2 overflow-y-auto mt-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              title={item.label}
              className={`w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-3 xl:px-4 xl:py-3.5 rounded-2xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="relative shrink-0">
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className="transition-transform group-hover:scale-110" />
                  {item.badge && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></span>
                  )}
              </div>
              <span className="hidden xl:block font-medium text-[15px]">{item.label}</span>
            </button>
          );
        })}

        {/* Online Friends Widget (Desktop Only) */}
        <div className="hidden xl:block mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h3 className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Online Friends</h3>
            <div className="space-y-3 px-2">
                {onlineFriends.map(friend => (
                    <button 
                        key={friend.id}
                        onClick={() => setView('MESSAGES')}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                    >
                        <Avatar src={friend.avatar} alt={friend.name} size="sm" isOnline={true} />
                        <span className="text-sm text-slate-600 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-white truncate">{friend.name}</span>
                    </button>
                ))}
            </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900 z-10">
        <div className="flex items-center justify-center xl:justify-between px-0 xl:px-4 mb-2">
            <span className="hidden xl:block text-xs font-semibold text-slate-400 uppercase tracking-wider">Appearance</span>
            <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Toggle theme"
            >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
        </div>

        <div className="flex items-center justify-center xl:justify-start gap-3 px-2 xl:px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
            <Avatar src={user.avatar} alt={user.name} size="md" isOnline={true} />
            <div className="hidden xl:block flex-1 overflow-hidden">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                <div className="flex items-center gap-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Online • Lvl {user.level}</p>
                </div>
            </div>
            <button onClick={onLogout} className="hidden xl:block text-slate-400 hover:text-red-500 transition-colors" title="Logout">
                <LogOut size={18} />
            </button>
        </div>
        {/* Tablet Logout (now lg only) */}
        <button onClick={onLogout} className="xl:hidden w-full flex items-center justify-center p-2 text-slate-400 hover:text-red-500 transition-colors" title="Logout">
            <LogOut size={20} />
        </button>
      </div>
    </div>
  );
};
