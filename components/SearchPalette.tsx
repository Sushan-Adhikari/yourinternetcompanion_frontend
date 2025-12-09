
import React, { useState, useEffect, useRef } from 'react';
import { Search, X, User, Circle, Calendar, ChevronRight, Loader2 } from 'lucide-react';
import { Avatar } from './Avatar';
import { api } from '../services/api';
import { User as UserType, Event as EventType } from '../types';

interface SearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (type: 'USER' | 'CIRCLE' | 'EVENT', id: string) => void;
}

export const SearchPalette: React.FC<SearchPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ users: UserType[], events: EventType[], circles: string[] }>({ users: [], events: [], circles: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults({ users: [], events: [], circles: [] });
    }
  }, [isOpen]);

  useEffect(() => {
      const search = async () => {
          if (!query.trim()) {
              setResults({ users: [], events: [], circles: [] });
              return;
          }
          setLoading(true);
          try {
              const data = await api.search.query(query);
              setResults(data);
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };

      const timer = setTimeout(search, 300);
      return () => clearTimeout(timer);
  }, [query]);

  const hasResults = results.users.length > 0 || results.events.length > 0 || results.circles.length > 0;

  const handleSelect = (type: 'USER' | 'CIRCLE' | 'EVENT', id: string) => {
    onNavigate(type, id);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm transition-opacity ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={onClose}>
      <div 
        className={`absolute top-4 md:top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transition-all duration-200 ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 -translate-y-4'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800">
          <Search className="text-slate-400" size={20} />
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Search users, circles, events..." 
            className="flex-1 bg-transparent border-none outline-none text-lg text-slate-900 dark:text-white placeholder-slate-400"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {loading && <Loader2 size={18} className="animate-spin text-indigo-500" />}
          <button onClick={onClose} className="p-1 bg-slate-100 dark:bg-slate-800 rounded-md text-xs font-medium text-slate-500">ESC</button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
          {!query && (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <p>Type to search across the entire platform.</p>
            </div>
          )}

          {query && !loading && !hasResults && (
             <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                <p>No results found for "{query}"</p>
             </div>
          )}

          {hasResults && (
            <div className="space-y-4">
              {results.circles.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Circles</h3>
                  {results.circles.map(circle => (
                    <button 
                      key={circle}
                      onClick={() => handleSelect('CIRCLE', circle)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 group transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                          <Circle size={16} />
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{circle}</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              )}

              {results.users.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-2">People</h3>
                  {results.users.map(user => (
                    <button 
                      key={user.id}
                      onClick={() => handleSelect('USER', user.id)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 group transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar src={user.avatar} alt={user.name} size="sm" isOnline={user.isOnline} />
                        <div className="text-left">
                          <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.location}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Events</h3>
                  {results.events.map(event => (
                    <button 
                      key={event.id}
                      onClick={() => handleSelect('EVENT', event.id)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 group transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                          <Calendar size={16} />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-slate-900 dark:text-white">{event.title}</p>
                          <p className="text-xs text-slate-500">{event.date}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
