
import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { Story } from '../types';
import { api } from '../services/api';

interface StoryRailProps {
  currentUserAvatar: string;
  onAddStory?: () => void;
}

export const StoryRail: React.FC<StoryRailProps> = ({ currentUserAvatar, onAddStory }) => {
  const [selectedStory, setSelectedStory] = useState<string | null>(null);
  const [stories, setStories] = useState<Story[]>([]);

  useEffect(() => {
      const fetchStories = async () => {
          try {
              const data = await api.posts.getStories();
              setStories(data);
          } catch (e) {
              console.error("Failed to load stories");
          }
      };
      fetchStories();
  }, []);

  const activeStory = stories.find(s => s.id === selectedStory);

  return (
    <>
        <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 pt-2 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 items-start">
            {/* Create Story */}
            <div 
                className="flex flex-col items-center gap-2 cursor-pointer group shrink-0"
                onClick={onAddStory}
            >
                <div className="relative w-16 h-16 rounded-full p-[3px] border-2 border-slate-200 dark:border-slate-700 border-dashed hover:border-indigo-500 transition-colors bg-white dark:bg-slate-900">
                    <Avatar src={currentUserAvatar} alt="Me" size="full" className="w-full h-full" />
                    <div className="absolute bottom-0 right-0 bg-indigo-600 text-white rounded-full p-1 border-2 border-white dark:border-slate-900 group-hover:scale-110 transition-transform shadow-sm">
                        <Plus size={12} strokeWidth={3} />
                    </div>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Add Story</span>
            </div>

            {/* Stories */}
            {stories.map(story => (
                <div 
                    key={story.id} 
                    className="flex flex-col items-center gap-2 cursor-pointer shrink-0 group"
                    onClick={() => setSelectedStory(story.id)}
                >
                    <div className={`w-16 h-16 rounded-full p-[3px] transition-transform group-hover:scale-105 ${story.isSeen ? 'bg-slate-200 dark:bg-slate-700' : 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'}`}>
                        <div className="w-full h-full rounded-full border-2 border-white dark:border-slate-900 overflow-hidden bg-white dark:bg-slate-900">
                            <img src={story.userAvatar} alt={story.userName} className="w-full h-full object-cover" />
                        </div>
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 max-w-[64px] truncate">{story.userName}</span>
                </div>
            ))}
        </div>

        {/* Story Viewer Modal */}
        {selectedStory && activeStory && (
            <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-0 md:p-4 animate-in fade-in duration-200 backdrop-blur-sm">
                <button 
                    onClick={() => setSelectedStory(null)} 
                    className="absolute top-6 right-6 text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full z-20 transition-all"
                >
                    <X size={32} />
                </button>
                
                <div className="relative w-full h-full md:max-w-md md:h-auto md:aspect-[9/16] bg-slate-800 md:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
                    <img src={activeStory.image} alt="Story" className="absolute inset-0 w-full h-full object-cover" />
                    
                    {/* Story Header */}
                    <div className="absolute top-0 left-0 right-0 p-4 pt-12 md:pt-4 bg-gradient-to-b from-black/60 to-transparent flex items-center gap-3 z-10">
                         {/* Progress Bar */}
                         <div className="absolute top-0 left-0 right-0 flex gap-1 p-2">
                             <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                                 <div className="h-full bg-white animate-[progress_5s_linear]"></div>
                             </div>
                         </div>
                         
                         <Avatar src={activeStory.userAvatar} alt={activeStory.userName} size="md" className="border-2 border-white" />
                         <span className="text-white font-bold text-sm shadow-sm drop-shadow-md">{activeStory.userName}</span>
                         <span className="text-white/80 text-xs ml-auto drop-shadow-md">2h ago</span>
                    </div>

                    {/* Story Footer */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 md:pb-4 bg-gradient-to-t from-black/80 to-transparent z-10">
                        <div className="flex gap-4 items-center">
                            <input 
                                type="text" 
                                placeholder="Send message..." 
                                className="flex-1 bg-white/10 backdrop-blur-md rounded-full py-3 px-5 text-white placeholder-white/70 border border-white/20 focus:outline-none focus:bg-white/20 focus:border-white/50 transition-all"
                            />
                            <button className="text-white hover:scale-110 transition-transform">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
        <style>{`
            @keyframes progress {
                0% { width: 0%; }
                100% { width: 100%; }
            }
        `}</style>
    </>
  );
};
