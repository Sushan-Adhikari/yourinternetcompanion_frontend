
import React, { useState, useEffect } from 'react';
import { User, Interest, Theme, ViewState, Post } from '../types';
import { Button } from '../components/Button';
import { TagInput } from '../components/TagInput';
import { Input } from '../components/Input';
import { Edit2, MapPin, Calendar, Award, CheckCircle, Settings, Moon, Sun, Camera, Grid, List, Image as ImageIcon, Wand2, Coins, Plus } from 'lucide-react';
import { ToastType } from '../components/Toast';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { enhanceBio } from '../services/geminiService';
import { api } from '../services/api';
import { Skeleton } from '../components/Skeleton';

interface ProfileProps {
  user: User;
  isOwnProfile?: boolean;
  theme?: Theme;
  toggleTheme?: () => void;
  setView?: (view: ViewState) => void;
  onShowToast?: (message: string, type: ToastType) => void;
  onUpdateUser?: (updates: Partial<User>) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user: initialUser, isOwnProfile = true, theme, toggleTheme, setView, onShowToast, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState(initialUser);
  const [tempUser, setTempUser] = useState(initialUser);
  const [activeTab, setActiveTab] = useState<'posts' | 'about' | 'media'>('posts');
  const [isEnhancingBio, setIsEnhancingBio] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [media, setMedia] = useState<string[]>([]);

  useEffect(() => {
      // Fetch posts specific to this user
      const fetchPosts = async () => {
          setLoadingPosts(true);
          try {
              const data = await api.posts.getByUser(user.id);
              setPosts(data);
          } catch (e) {
              console.error(e);
          } finally {
              setLoadingPosts(false);
          }
      };
      
      const fetchMedia = async () => {
          try {
              const data = await api.users.getMedia(user.id);
              setMedia(data);
          } catch (e) { console.error(e); }
      };

      if (activeTab === 'posts') {
          fetchPosts();
      } else if (activeTab === 'media') {
          fetchMedia();
      }
  }, [user.id, activeTab]);

  const handleSave = () => {
    setUser(tempUser);
    if (onUpdateUser) onUpdateUser(tempUser);
    setIsEditing(false);
    onShowToast?.("Profile updated successfully", "success");
  };

  const handleCancel = () => {
    setTempUser(user);
    setIsEditing(false);
  };

  const updateInterests = (newInterests: Interest[]) => {
    setTempUser({ ...tempUser, interests: newInterests });
  };
  
  const handleAvatarClick = () => {
      if (!isEditing) return;
      const newAvatar = `https://picsum.photos/seed/${Date.now()}/200/200`;
      setTempUser({ ...tempUser, avatar: newAvatar });
  };

  const handleAiEnhanceBio = async () => {
      if (!tempUser.bio) return;
      setIsEnhancingBio(true);
      const enhanced = await enhanceBio(tempUser.bio, tempUser.interests.map(i => i.name));
      setTempUser({ ...tempUser, bio: enhanced });
      setIsEnhancingBio(false);
      onShowToast?.("Bio enhanced with AI magic!", "success");
  };

  const levelProgress = (user.points % 1000) / 10; 

  return (
    <div className="p-4 md:p-8 xl:p-10 max-w-6xl mx-auto animate-in fade-in w-full">
      
      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 dark:border-slate-800 mb-6 md:mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 md:h-32 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-90"></div>
        
        <div className="relative pt-12 md:pt-16 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 text-center md:text-left">
            <div className="relative shrink-0 group cursor-pointer" onClick={handleAvatarClick}>
                <Avatar 
                    src={isEditing ? tempUser.avatar : user.avatar} 
                    alt={user.name} 
                    size="2xl" 
                    className="border-4 border-white dark:border-slate-900 shadow-md bg-white"
                />
                {isEditing && (
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border-4 border-transparent">
                        <Camera className="text-white" />
                    </div>
                )}
                {!isEditing && isOwnProfile && (
                     <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full shadow-lg hover:bg-indigo-700 md:hidden">
                        <Edit2 size={16} />
                    </button>
                )}
            </div>
            
            <div className="flex-1 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
                    {isEditing ? tempUser.name : user.name}
                    {user.isVerified && <VerifiedBadge size={24} />}
                </h1>
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 md:gap-4 text-slate-500 dark:text-slate-400 mt-2 md:mt-1 text-sm">
                    <span className="flex items-center gap-1"><MapPin size={14} /> {isEditing ? tempUser.location : user.location}</span>
                    <span className="flex items-center gap-1"><Calendar size={14} /> Joined {user.joinedDate}</span>
                    {user.isAdmin && <span className="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded text-xs font-bold uppercase">Admin</span>}
                </div>
            </div>

            {isOwnProfile && !isEditing && (
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
                    <Button variant="secondary" className="bg-amber-500 hover:bg-amber-600 text-white border-none" icon={<Coins size={16}/>}>
                        {user.coins} Coins
                    </Button>
                    <Button onClick={() => setIsEditing(true)} variant="outline" className="hidden md:flex">Edit Profile</Button>
                </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        
        {/* Left Column: Stats & Gamification */}
        <div className="space-y-6 md:space-y-8 order-2 md:order-1 lg:order-1">
             {/* Gamification Card */}
             <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <Award className="text-amber-500" /> Circle Status
                </h3>
                
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Level {user.level}</span>
                    <span className="text-xs text-slate-400">{user.points} XP</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full mb-6 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" style={{ width: `${levelProgress}%` }}></div>
                </div>

                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Earned Badges</h4>
                <div className="grid grid-cols-4 gap-2">
                    {user.badges.map(badge => (
                        <div key={badge.id} className="aspect-square rounded-xl flex items-center justify-center text-2xl bg-slate-50 dark:bg-slate-800 tooltip cursor-help transition-transform hover:scale-105" title={badge.name}>
                            {badge.icon}
                        </div>
                    ))}
                    {user.badges.length === 0 && <p className="text-xs text-slate-400 col-span-4">No badges yet. Join events to earn!</p>}
                </div>
            </div>
            
            {/* Settings (Mobile Only) */}
            {isOwnProfile && (
                <div className="lg:hidden bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Settings className="text-slate-400" size={20} /> Settings
                    </h3>
                    <div className="space-y-3">
                         {setView && (
                             <button onClick={() => setView('SETTINGS')} className="w-full text-left px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex justify-between items-center">
                                <span>Account & Privacy</span>
                                <Settings size={16} />
                             </button>
                         )}
                         {toggleTheme && (
                             <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                                <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                                    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />} Appearance
                                </span>
                                <button onClick={toggleTheme} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/50 px-3 py-1.5 rounded-lg">
                                    {theme === 'light' ? 'Switch Dark' : 'Switch Light'}
                                </button>
                             </div>
                         )}
                    </div>
                </div>
            )}
        </div>

        {/* Right Column: Tabbed Content */}
        <div className="md:col-span-1 lg:col-span-2 space-y-6 md:space-y-8 order-1 md:order-2 lg:order-2">
            
            {/* Tabs */}
            {!isEditing && (
                <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-1">
                    <button 
                        onClick={() => setActiveTab('posts')}
                        className={`px-4 py-2 font-medium text-sm rounded-lg transition-colors flex items-center gap-2 ${activeTab === 'posts' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
                    >
                        <List size={16} /> Posts
                    </button>
                    <button 
                        onClick={() => setActiveTab('about')}
                        className={`px-4 py-2 font-medium text-sm rounded-lg transition-colors flex items-center gap-2 ${activeTab === 'about' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
                    >
                        <CheckCircle size={16} /> About
                    </button>
                    <button 
                        onClick={() => setActiveTab('media')}
                        className={`px-4 py-2 font-medium text-sm rounded-lg transition-colors flex items-center gap-2 ${activeTab === 'media' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
                    >
                        <ImageIcon size={16} /> Media
                    </button>
                </div>
            )}

            {/* Editing Form */}
            {isEditing && (
                 <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-6">
                     <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit Profile</h3>
                     
                     <div className="grid md:grid-cols-2 gap-4">
                        <Input 
                            label="Full Name" 
                            value={tempUser.name} 
                            onChange={(e) => setTempUser({...tempUser, name: e.target.value})}
                        />
                        <Input 
                            label="Location" 
                            value={tempUser.location} 
                            onChange={(e) => setTempUser({...tempUser, location: e.target.value})}
                        />
                     </div>
                     
                     <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Bio</label>
                         <div className="relative">
                            <textarea 
                                className="w-full h-32 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none resize-none"
                                value={tempUser.bio}
                                onChange={(e) => setTempUser({...tempUser, bio: e.target.value})}
                            />
                            <button 
                                onClick={handleAiEnhanceBio}
                                disabled={isEnhancingBio || !tempUser.bio}
                                className="absolute bottom-3 right-3 p-2 bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors tooltip flex items-center gap-1 text-xs font-bold"
                                title="Enhance with AI"
                            >
                                {isEnhancingBio ? <Wand2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                                AI Rewrite
                            </button>
                         </div>
                     </div>
                     
                     <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Interests</label>
                         <TagInput interests={tempUser.interests} onChange={updateInterests} />
                     </div>

                     <div className="flex justify-end gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
                        <Button onClick={handleSave} icon={<CheckCircle size={18} />}>Save Changes</Button>
                    </div>
                 </div>
            )}

            {/* Tab Content: Posts */}
            {!isEditing && activeTab === 'posts' && (
                <div className="space-y-6">
                    {loadingPosts ? (
                        <Skeleton height={200} variant="rectangular" />
                    ) : posts.length > 0 ? (
                        posts.map(post => (
                            <PostCard key={post.id} post={post} currentUser={user} />
                        ))
                    ) : (
                        <div className="text-center py-10 text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800">
                            <p>No posts yet.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Tab Content: About */}
            {!isEditing && activeTab === 'about' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Bio</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{user.bio}</p>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Interests</h3>
                            <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                                {user.interests.length} Tags
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {user.interests.map(interest => (
                                <span key={interest.id} className="px-3 py-1.5 md:px-4 md:py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-xl text-sm font-medium border border-indigo-100 dark:border-indigo-800/50">
                                    {interest.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content: Media */}
            {!isEditing && activeTab === 'media' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Shared Photos</h3>
                    {media.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {media.map((src, index) => (
                                <div key={index} className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
                                    <img src={src} alt="Shared media" className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500 text-sm">No media shared yet.</p>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
