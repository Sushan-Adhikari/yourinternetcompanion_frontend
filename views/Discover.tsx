
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { X, Heart, Check, Zap, MapPin, Info } from 'lucide-react';
import { Button } from '../components/Button';
import { analyzeCompatibility } from '../services/geminiService';
import { Avatar } from '../components/Avatar';
import { UserProfileModal } from '../components/UserProfileModal';
import { api } from '../services/api';
import { storageService } from '../services/storage';
import { Skeleton } from '../components/Skeleton';

export const Discover: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
      const loadUsers = async () => {
          try {
              const data = await api.users.getRecommended();
              setUsers(data);
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      loadUsers();
  }, []);

  const currentUser = users[currentIndex];
  const isFinished = currentIndex >= users.length && users.length > 0;
  const myProfile = storageService.getUser();

  useEffect(() => {
    if (currentUser) {
        setIsAnalyzing(true);
        analyzeCompatibility(myProfile, currentUser).then(analysis => {
            setAiAnalysis(analysis);
            setIsAnalyzing(false);
        });
    }
  }, [currentUser, myProfile]);

  const handleSwipe = (dir: 'left' | 'right') => {
    setDirection(dir);
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setDirection(null);
      setAiAnalysis(null);
    }, 300); // Wait for animation
  };

  if (loading) {
      return (
          <div className="h-[calc(100dvh-60px)] flex items-center justify-center">
             <div className="w-full max-w-sm aspect-[3/4.8] bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-100 dark:border-slate-800">
                 <Skeleton height="55%" width="100%" className="mb-4 rounded-2xl" />
                 <Skeleton height={24} width="60%" className="mb-2" />
                 <Skeleton height={16} width="40%" className="mb-4" />
                 <Skeleton height={80} width="100%" />
             </div>
          </div>
      );
  }

  if (isFinished || users.length === 0) {
    return (
      <div className="h-[calc(100dvh-60px)] md:h-[calc(100vh-40px)] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6 animate-in zoom-in">
            <Check size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">You're all caught up!</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-xs">We're looking for more people who share your vibe. Check back later.</p>
        <Button onClick={() => setCurrentIndex(0)}>Review Again</Button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100dvh-60px)] md:h-[calc(100vh)] flex flex-col items-center justify-center p-4 relative overflow-hidden w-full">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-10 w-64 h-64 bg-indigo-300 dark:bg-indigo-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-64 h-64 bg-teal-300 dark:bg-teal-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000 pointer-events-none"></div>

      {/* User Profile Modal for detailed view */}
      <UserProfileModal 
        user={currentUser}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onConnect={() => {
            setShowProfileModal(false);
            handleSwipe('right');
        }}
      />

      {/* Card Stack */}
      <div className={`relative w-full max-w-[320px] sm:max-w-[360px] md:max-w-sm aspect-[3/4.8] md:aspect-[3/4.2] transition-transform duration-300 ${direction === 'left' ? '-translate-x-full rotate-[-20deg] opacity-0' : direction === 'right' ? 'translate-x-full rotate-[20deg] opacity-0' : ''}`}>
        
        {/* The Card */}
        <div className="absolute inset-0 bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col">
            <div className="relative h-[55%] shrink-0">
                <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20">
                    <h2 className="text-2xl md:text-3xl font-bold text-white">{currentUser.name}</h2>
                    <div className="flex items-center gap-1 text-white/90 text-sm mt-1">
                        <MapPin size={14} /> {currentUser.location}
                    </div>
                </div>
                {currentUser.matchScore && (
                    <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-indigo-600 dark:text-indigo-400 font-bold text-sm shadow-sm flex items-center gap-1">
                        <Zap size={14} fill="currentColor" /> {currentUser.matchScore}% Match
                    </div>
                )}
                
                {/* View Profile Trigger */}
                <button 
                    onClick={() => setShowProfileModal(true)}
                    className="absolute top-4 left-4 p-2 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white transition-colors"
                    title="View Full Profile"
                >
                    <Info size={20} />
                </button>
            </div>
            
            <div className="p-5 md:p-6 flex-1 flex flex-col min-h-0">
                <div className="flex gap-2 flex-wrap mb-3 md:mb-4 shrink-0">
                    {currentUser.interests.slice(0,3).map(i => (
                        <span key={i.id} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium whitespace-nowrap">
                            {i.name}
                        </span>
                    ))}
                    {currentUser.interests.length > 3 && <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium">+{currentUser.interests.length - 3}</span>}
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-auto line-clamp-3 md:line-clamp-4">{currentUser.bio}</p>
                
                {/* AI Insight */}
                <div className="mt-3 md:mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800 shrink-0">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center shrink-0">
                            <Zap size={10} className="text-white" />
                        </div>
                        <span className="text-[10px] uppercase font-bold text-indigo-700 dark:text-indigo-300 tracking-wider">AI Insight</span>
                    </div>
                    <p className="text-xs text-indigo-900 dark:text-indigo-200 italic line-clamp-2">
                        {isAnalyzing ? "Analyzing..." : aiAnalysis}
                    </p>
                </div>
            </div>
        </div>

        {/* Controls */}
        <div className="absolute -bottom-20 left-0 right-0 flex justify-center gap-6">
            <button 
                onClick={() => handleSwipe('left')}
                className="w-14 h-14 bg-white dark:bg-slate-800 rounded-full shadow-lg shadow-slate-200 dark:shadow-none text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-700 flex items-center justify-center transition-all hover:scale-110 active:scale-95 border border-slate-100 dark:border-slate-700"
            >
                <X size={28} />
            </button>
            <button 
                onClick={() => handleSwipe('right')}
                className="w-14 h-14 bg-indigo-600 rounded-full shadow-lg shadow-indigo-300 dark:shadow-none text-white flex items-center justify-center transition-all hover:scale-110 hover:bg-indigo-700 active:scale-95"
            >
                <Heart size={28} fill="currentColor" />
            </button>
        </div>

      </div>
    </div>
  );
};
