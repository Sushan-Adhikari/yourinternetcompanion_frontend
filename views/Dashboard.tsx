
import React, { useState, useEffect } from 'react';
import { User, Post, Language, Event, Ad } from '../types';
import {  Activity, Star, TrendingUp, Users, Award, PenSquare, Globe, CheckCircle, BarChart2, ArrowUpRight, Image as ImageIcon, Plus, Bookmark, Coins, Zap } from 'lucide-react';
import { Button } from '../components/Button';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TRANSLATIONS } from '../constants';
import { PostCard } from '../components/PostCard';
import { Modal } from '../components/Modal';
import { ToastType } from '../components/Toast';
import { FileUploader } from '../components/FileUploader';
import { Skeleton } from '../components/Skeleton';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { StoryRail } from '../components/StoryRail';
import { ScrollToTop } from '../components/ScrollToTop';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { UserProfileModal } from '../components/UserProfileModal';
import { SponsoredCard } from '../components/SponsoredCard';
import { checkContentSafety } from '../services/geminiService';
import { CoinStoreModal } from '../components/CoinStoreModal';
import { api } from '../services/api';

interface DashboardProps {
  user: User;
  onShowToast: (message: string, type: ToastType) => void;
  onUpdateUser?: (updates: Partial<User>) => void;
  onNavigateToCircle?: (circleName: string) => void;
  onAwardXP?: (amount: number, reason: string) => void;
  onReport?: (id: string) => void;
  onMessageUser?: (userId: string) => void;
  onToggleBookmark?: (postId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onShowToast, onUpdateUser, onNavigateToCircle, onAwardXP, onReport, onMessageUser, onToggleBookmark }) => {
  const [showFeedSettings, setShowFeedSettings] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [matchRequestSent, setMatchRequestSent] = useState(false);
  const [sortMethod, setSortMethod] = useState<'recent' | 'popular'>('recent');
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [loadingPosts, setLoadingPosts] = useState(true);
  
  // Widget Data State
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [sidebarEvents, setSidebarEvents] = useState<Event[]>([]);
  const [dailyMatchUser, setDailyMatchUser] = useState<User | null>(null);
  const [ads, setAds] = useState<Ad[]>([]);
  const [userStats, setUserStats] = useState<{ interests: any[], activity: any[] } | null>(null);
  const [myCircles, setMyCircles] = useState<string[]>([]);

  // Widget State
  const [connectedUsers, setConnectedUsers] = useState<Set<string>>(new Set());
  const [selectedUserProfile, setSelectedUserProfile] = useState<User | null>(null);

  // Translation Helper with Fallback
  const t = TRANSLATIONS[user.language || 'en-US'] || TRANSLATIONS['en-US'];

  // Feed State
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // New Post State
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [selectedCircle, setSelectedCircle] = useState('General');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  
  // New Story State
  const [newStoryImage, setNewStoryImage] = useState<string | null>(null);

  // Revenue
  const [showCoinStore, setShowCoinStore] = useState(false);

  useEffect(() => {
      const fetchData = async () => {
          setLoadingPosts(true);
          try {
              const [feed, suggested, events, recommendedUsers, adsData, stats, circles] = await Promise.all([
                  api.posts.getFeed(),
                  api.users.getSuggested(),
                  api.events.getAll(),
                  api.users.getRecommended(),
                  api.ads.getAll(),
                  api.users.getStats(user.id),
                  api.users.getMyCircles()
              ]);
              setPosts(feed);
              setSuggestedUsers(suggested);
              setSidebarEvents(events.slice(0, 3));
              setAds(adsData);
              setUserStats(stats);
              setMyCircles(circles);
              if (recommendedUsers.length > 0) setDailyMatchUser(recommendedUsers[0]);
          } catch (e) {
              onShowToast("Failed to load dashboard data", "error");
          } finally {
              setLoadingPosts(false);
          }
      };
      fetchData();
  }, [onShowToast, user.id]);

  // Filter & Sort Posts
  let displayedPosts = activeTab === 'saved' 
    ? posts.filter(p => user.savedPostIds?.includes(p.id))
    : [...posts];

  displayedPosts = displayedPosts.sort((a, b) => {
      // Boosted posts always on top
      if (a.isPromoted && !b.isPromoted) return -1;
      if (!a.isPromoted && b.isPromoted) return 1;

      if (sortMethod === 'popular') {
          return b.likes - a.likes;
      }
      return 0; // Keeping default mock order for recent
  });

  const handleConnect = async () => {
      if (!dailyMatchUser) return;
      try {
          await api.users.connect(dailyMatchUser.id);
          setMatchRequestSent(true);
          onShowToast(t.sent, "success");
          onAwardXP?.(15, "New Connection Request");
      } catch (e) {
          onShowToast("Failed to connect", "error");
      }
  };

  const handleWidgetConnect = async (userId: string) => {
      try {
          await api.users.connect(userId);
          const newSet = new Set(connectedUsers);
          newSet.add(userId);
          setConnectedUsers(newSet);
          onShowToast("Connection request sent!", "success");
          onAwardXP?.(5, "New Connection Request");
      } catch (e) {
          onShowToast("Failed to send request", "error");
      }
  };

  const handleCreatePost = async () => {
    if (!newPostText.trim() && !newPostImage) return;
    
    setIsPosting(true);

    // AI Safety Check
    const isSafe = await checkContentSafety(newPostText);
    if (!isSafe) {
        onShowToast("Post flagged as inappropriate. Please revise.", "error");
        setIsPosting(false);
        return;
    }

    try {
        const poll = showPollCreator && pollQuestion && pollOptions[0] && pollOptions[1] ? {
            id: 'poll-' + Date.now(),
            question: pollQuestion,
            options: pollOptions.filter(o => o).map((o, i) => ({ id: i.toString(), text: o, votes: 0 })),
            totalVotes: 0
        } : undefined;

        const newPost = await api.posts.create({
            content: newPostText,
            image: newPostImage || undefined,
            circle: selectedCircle,
            poll
        });

        setPosts([newPost, ...posts]);
        setNewPostText('');
        setNewPostImage(null);
        setPollQuestion('');
        setPollOptions(['', '']);
        setShowPollCreator(false);
        setShowCreatePost(false);
        onShowToast("Post published successfully!", "success");
        onAwardXP?.(20, "Created a Post");
    } catch (e) {
        onShowToast("Failed to create post", "error");
    } finally {
        setIsPosting(false);
    }
  };

  const handleCreateStory = () => {
      if (!newStoryImage) return;
      setShowCreateStory(false);
      setNewStoryImage(null);
      onShowToast("Story added successfully!", "success");
      onAwardXP?.(10, "Added a Story");
  };

  const handleLoadMore = () => {
      setIsLoadingMore(true);
      setTimeout(() => {
          // Simulate fetching older posts by duplicating existing ones with new IDs
          const olderPosts = posts.slice(0, 2).map(p => ({
              ...p,
              id: `old-${p.id}-${Date.now()}`,
              time: '2 days ago'
          }));
          setPosts(prev => [...prev, ...olderPosts]);
          setIsLoadingMore(false);
      }, 1500);
  };

  const changeLanguage = (lang: Language) => {
      if (onUpdateUser) {
          onUpdateUser({ language: lang });
      }
  };

  const handlePurchaseCoins = async (amount: number, cost: number) => {
      try {
          const result = await api.payment.purchaseCoins(amount, cost);
          if (result.success && onUpdateUser) {
              onUpdateUser({ coins: (user.coins || 0) + result.newBalance });
              onShowToast(`Successfully purchased ${amount} coins!`, "success");
          }
      } catch (e) {
          onShowToast("Transaction failed.", "error");
      }
  };

  const handleBoostPost = (postId: string) => {
      if (user.coins < 50) {
          onShowToast("Not enough coins to boost post.", "error");
          setShowCoinStore(true);
          return;
      }
      
      if (onUpdateUser) {
          onUpdateUser({ coins: user.coins - 50 });
      }

      setPosts(prev => prev.map(p => p.id === postId ? { ...p, isPromoted: true } : p));
      onShowToast("Post boosted successfully!", "success");
  };

  const handleTipUser = (amount: number) => {
      if (user.coins < amount) {
          onShowToast("Not enough coins to send gift.", "error");
          setShowCoinStore(true);
          return;
      }
      if (onUpdateUser) {
          onUpdateUser({ coins: user.coins - amount });
          onShowToast(`Sent ${amount} coins gift!`, "success");
      }
  };

  return (
    <div className="p-4 md:p-8 xl:p-10 space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto w-full relative">
      <ScrollToTop />
      
      {/* Mobile Floating Action Button - Hidden on lg screens now */}
      <button 
        type="button"
        onClick={() => setShowCreatePost(true)}
        className="lg:hidden fixed bottom-20 right-4 z-50 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-500/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-all overflow-hidden border-none outline-none"
        aria-label="Create Post"
      >
        <Plus size={28} />
      </button>

      {/* User Profile Modal for Widgets */}
      <UserProfileModal 
          user={selectedUserProfile} 
          isOpen={!!selectedUserProfile} 
          onClose={() => setSelectedUserProfile(null)} 
          onConnect={() => {
              if(selectedUserProfile) handleWidgetConnect(selectedUserProfile.id);
              setSelectedUserProfile(null);
          }}
          onMessage={(userId) => {
              setSelectedUserProfile(null);
              onMessageUser?.(userId);
          }}
      />

      <CoinStoreModal 
        isOpen={showCoinStore} 
        onClose={() => setShowCoinStore(false)} 
        onPurchase={handlePurchaseCoins}
        currentBalance={user.coins || 0}
      />

      {/* Create Story Modal */}
      <Modal isOpen={showCreateStory} onClose={() => setShowCreateStory(false)} title="Add to Story">
          <div className="space-y-4">
              <p className="text-sm text-slate-500">Share a photo that disappears after 24 hours.</p>
              <FileUploader onFileSelect={setNewStoryImage} />
              <div className="flex justify-end pt-2">
                  <Button onClick={handleCreateStory} disabled={!newStoryImage}>Share Story</Button>
              </div>
          </div>
      </Modal>

      {/* Create Post Modal */}
      <Modal isOpen={showCreatePost} onClose={() => setShowCreatePost(false)} title="Create Post" size="lg">
          <div className="space-y-4">
              <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} alt={user.name} size="md" />
                  <div>
                      <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                          {user.name}
                          {user.isVerified && <VerifiedBadge size={14} />}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-slate-500">Posting to:</span>
                          <select 
                            className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-indigo-600 rounded-lg px-2 py-0.5 border-none outline-none cursor-pointer"
                            value={selectedCircle}
                            onChange={(e) => setSelectedCircle(e.target.value)}
                          >
                              <option value="General">General</option>
                              <option value="Photography">Photography</option>
                              <option value="Tech">Tech</option>
                              <option value="Art">Art</option>
                          </select>
                      </div>
                  </div>
              </div>

              <textarea 
                  className="w-full h-32 p-4 text-lg bg-transparent border-none outline-none resize-none text-slate-900 dark:text-white placeholder-slate-400"
                  placeholder={t.create}
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  autoFocus
              />
              
              {showPollCreator && (
                  <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl space-y-3">
                      <input 
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 px-2 py-1 outline-none text-slate-900 dark:text-white"
                        placeholder="Ask a question..."
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                      />
                      {pollOptions.map((opt, idx) => (
                          <div key={idx} className="flex gap-2">
                              <input 
                                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm outline-none"
                                placeholder={`Option ${idx + 1}`}
                                value={opt}
                                onChange={(e) => {
                                    const newOpts = [...pollOptions];
                                    newOpts[idx] = e.target.value;
                                    setPollOptions(newOpts);
                                }}
                              />
                          </div>
                      ))}
                      <button type="button" onClick={() => setPollOptions([...pollOptions, ''])} className="text-xs text-indigo-600 font-medium hover:underline">+ Add Option</button>
                  </div>
              )}

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex gap-4">
                  <div className="flex-1">
                     <FileUploader onFileSelect={setNewPostImage} />
                  </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setShowPollCreator(!showPollCreator)}>
                      {showPollCreator ? 'Remove Poll' : 'Add Poll'}
                  </Button>
                  <Button onClick={handleCreatePost} disabled={(!newPostText.trim() && !newPostImage) || isPosting} isLoading={isPosting}>
                      Post
                  </Button>
              </div>
          </div>
      </Modal>

      {/* Feed Settings Modal */}
      <Modal isOpen={showFeedSettings} onClose={() => setShowFeedSettings(false)} title="Customize Feed">
          <div className="space-y-6">
              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                      <Globe size={16} /> Content Language
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                      {['en-US', 'en-GB', 'es', 'fr', 'hi'].map((lang) => (
                          <button
                              key={lang}
                              onClick={() => changeLanguage(lang as Language)}
                              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                                  user.language === lang 
                                  ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 text-indigo-700 dark:text-indigo-300' 
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300'
                              }`}
                          >
                              {lang === 'en-US' ? 'English (US)' : 
                               lang === 'en-GB' ? 'English (UK)' : 
                               lang === 'es' ? 'Español' : 
                               lang === 'fr' ? 'Français' : 'Hindi'}
                          </button>
                      ))}
                  </div>
              </div>

              <Button className="w-full" onClick={() => { setShowFeedSettings(false); onShowToast('Feed preferences updated', 'success'); }}>Apply Changes</Button>
          </div>
      </Modal>

      {/* Insights Modal */}
      <Modal isOpen={showInsights} onClose={() => setShowInsights(false)} title="Your Activity Insights" size="lg">
          {userStats && (
            <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium mb-1">Weekly Connections</p>
                        <h4 className="text-3xl font-bold text-slate-900 dark:text-white">+12</h4>
                        <p className="text-xs text-indigo-400 flex items-center gap-1 mt-1"><ArrowUpRight size={12}/> 15% vs last week</p>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-800">
                        <p className="text-sm text-amber-600 dark:text-amber-400 font-medium mb-1">Events Attended</p>
                        <h4 className="text-3xl font-bold text-slate-900 dark:text-white">3</h4>
                        <p className="text-xs text-amber-500 flex items-center gap-1 mt-1">On track for "Socialite" badge</p>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800">
                        <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Engagement Score</p>
                        <h4 className="text-3xl font-bold text-slate-900 dark:text-white">High</h4>
                        <p className="text-xs text-emerald-500 flex items-center gap-1 mt-1">Top 10% of users</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <BarChart2 size={18} /> Time Spent on Interests (Hours)
                    </h4>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={userStats.activity}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.2} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: 'white' }}
                                    cursor={{fill: 'transparent'}}
                                />
                                <Bar dataKey="hours" fill="#6366f1" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
          )}
      </Modal>

      <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">{t.greeting} {user.name.split(' ')[0]}</h1>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-1">{t.subtitle}</p>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
             <div className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-100 dark:border-amber-900">
                <Award size={16} className="md:w-[18px]" />
                <span className="font-bold text-sm md:text-base whitespace-nowrap">{user.points} XP</span>
             </div>
            <Button 
                variant="outline" 
                size="sm" 
                className="hidden sm:flex dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
                onClick={() => setShowFeedSettings(true)}
            >
                Customise Feed
            </Button>
        </div>
      </header>

      {/* Stories Rail */}
      <StoryRail currentUserAvatar={user.avatar} onAddStory={() => setShowCreateStory(true)} />

      {/* Stats / Interest Graph / Daily Match */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 md:col-span-2 flex flex-col sm:flex-row gap-6 items-center">
            <div className="flex-1 text-center sm:text-left w-full">
                 <h3 className="font-bold text-lg mb-2 flex items-center justify-center sm:justify-start gap-2 text-slate-900 dark:text-white">
                    <Activity className="text-indigo-500" size={20}/> Your Interest Footprint
                 </h3>
                 <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Your engagement has leaned heavily towards <strong>Art</strong> and <strong>Tech</strong> this week.</p>
                 <Button size="sm" className="w-full sm:w-auto" onClick={() => setShowInsights(true)}>View Insights</Button>
            </div>
            <div className="w-full sm:w-48 h-48 shrink-0 flex justify-center">
                <div className="w-48 h-48" style={{ minWidth: '192px', minHeight: '192px' }}>
                    {userStats && (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                            <Pie data={userStats.interests} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {userStats.interests.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: 'white' }} 
                                itemStyle={{ color: 'white' }}
                            />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>

        {dailyMatchUser && (
            <div className="bg-indigo-600 dark:bg-indigo-700 p-6 rounded-3xl shadow-lg shadow-indigo-200 dark:shadow-none text-white flex flex-col justify-between relative overflow-hidden min-h-[240px] md:col-span-2 lg:col-span-1">
                <div className="relative z-10">
                    <div 
                        className="cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setSelectedUserProfile(dailyMatchUser)}
                    >
                        <h3 className="font-bold text-xl mb-1">Daily Match</h3>
                        <p className="text-indigo-100 text-sm mb-4">{dailyMatchUser.name} matches {dailyMatchUser.matchScore}% with your interests.</p>
                    </div>
                    <div className="flex -space-x-2 overflow-hidden mb-4">
                        <Avatar src={user.avatar} alt="Me" className="ring-2 ring-indigo-500" size="sm" />
                        <Avatar 
                            src={dailyMatchUser.avatar} 
                            alt={dailyMatchUser.name} 
                            className="ring-2 ring-indigo-500 cursor-pointer" 
                            size="sm" 
                            onClick={() => setSelectedUserProfile(dailyMatchUser)}
                        />
                    </div>
                    {matchRequestSent ? (
                        <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white w-full border-none shadow-none cursor-default" disabled>
                            <CheckCircle size={16} className="mr-2" /> {t.sent}
                        </Button>
                    ) : (
                        <Button 
                            size="sm" 
                            onClick={handleConnect} 
                            className="bg-white !text-indigo-600 hover:bg-gray-100 w-full border-none shadow-none !hover:bg-indigo-50"
                        >
                            {t.connect}
                        </Button>
                    )}
                </div>
                <Star className="absolute -bottom-4 -right-4 text-indigo-500 opacity-50" size={120} />
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed Column */}
          <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.pulse}</h2>
                <div className="flex gap-2 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800 w-fit">
                    <button 
                        type="button"
                        onClick={() => setActiveTab('all')}
                        className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'all' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
                    >
                        All Posts
                    </button>
                    <button 
                        type="button"
                        onClick={() => setActiveTab('saved')}
                        className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${activeTab === 'saved' ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
                    >
                        <Bookmark size={14} /> Saved
                    </button>
                </div>
              </div>
              
              {activeTab === 'all' && (
                  <div className="flex gap-2">
                        <button 
                            type="button"
                            onClick={() => setSortMethod('recent')}
                            className={`text-xs font-medium px-3 py-1 rounded-full transition-colors border ${sortMethod === 'recent' ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300' : 'border-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
                        >
                            {t.recent}
                        </button>
                        <button 
                            type="button"
                            onClick={() => setSortMethod('popular')}
                            className={`text-xs font-medium px-3 py-1 rounded-full transition-colors border ${sortMethod === 'popular' ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300' : 'border-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
                        >
                            {t.popular}
                        </button>
                  </div>
              )}

              {/* Create Post Input Trigger */}
              <div onClick={() => setShowCreatePost(true)} className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow group">
                   <Avatar src={user.avatar} alt="Me" size="md" />
                   <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4 py-3 text-slate-400 dark:text-slate-500 text-sm flex items-center justify-between group-hover:bg-slate-100 dark:group-hover:bg-slate-700 transition-colors">
                       <span>{t.create}</span>
                       <div className="flex gap-2">
                           <ImageIcon size={16} className="text-slate-400" />
                           <PenSquare size={16} />
                       </div>
                   </div>
              </div>

              {/* Posts */}
              <div className="space-y-6">
                  {loadingPosts ? (
                      // Skeletons while loading
                      Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
                            <div className="flex gap-3 items-center">
                                <Skeleton variant="circular" width={48} height={48} />
                                <div>
                                    <Skeleton width={120} height={20} className="mb-2" />
                                    <Skeleton width={80} height={14} />
                                </div>
                            </div>
                            <Skeleton variant="text" width="100%" height={20} />
                            <Skeleton variant="text" width="80%" height={20} />
                            <Skeleton variant="rectangular" width="100%" height={200} />
                        </div>
                      ))
                  ) : displayedPosts.length === 0 ? (
                      <EmptyState 
                          icon={<Bookmark size={40}/>} 
                          title="No posts found" 
                          description={activeTab === 'saved' ? "You haven't saved any posts yet." : "It looks a bit empty here."} 
                      />
                  ) : (
                      <>
                        {displayedPosts.map((post, index) => (
                           <React.Fragment key={post.id}>
                                <PostCard 
                                    post={post} 
                                    currentUser={user} 
                                    onCircleClick={onNavigateToCircle} 
                                    onAwardXP={onAwardXP}
                                    onReport={onReport}
                                    onMessageUser={onMessageUser}
                                    isBookmarked={user.savedPostIds?.includes(post.id)}
                                    onToggleBookmark={onToggleBookmark}
                                    onBoost={handleBoostPost}
                                    onTip={handleTipUser}
                                />
                                {/* Inject Ad every 3rd post */}
                                {index > 0 && index % 3 === 0 && ads[0] && (
                                    <SponsoredCard ad={ads[0]} />
                                )}
                           </React.Fragment>
                        ))}
                        
                        {activeTab === 'all' && (
                            <div className="pt-4 flex justify-center">
                                <Button 
                                    variant="ghost" 
                                    onClick={handleLoadMore} 
                                    isLoading={isLoadingMore}
                                    className="w-full text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                                >
                                    {isLoadingMore ? 'Loading...' : t.loadMore}
                                </Button>
                            </div>
                        )}
                      </>
                  )}
              </div>
          </div>

          {/* Right Sidebar Column (Events & Circles) */}
          <div className="space-y-8">
             {/* Coin Wallet */}
             <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-6 text-white shadow-lg">
                 <div className="flex items-center justify-between mb-4">
                     <div>
                         <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">My Wallet</p>
                         <h3 className="text-2xl font-bold flex items-center gap-2">
                            <Coins className="text-amber-500" /> {user.coins?.toLocaleString() || 0}
                         </h3>
                     </div>
                     <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white border-none" onClick={() => setShowCoinStore(true)} icon={<Plus size={16}/>}>
                        Top Up
                     </Button>
                 </div>
                 <p className="text-xs text-slate-400">Use coins to tip creators and boost visibility.</p>
             </div>

             {/* Quick Circles */}
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t.circles}</h2>
                <div className="flex flex-wrap gap-2">
                    {myCircles.map((circle, i) => (
                        <div 
                            key={i} 
                            onClick={() => onNavigateToCircle?.(circle)}
                            className="px-3 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors cursor-pointer group"
                        >
                            <Users size={14} className="text-indigo-500" />
                            <span className="font-semibold text-xs md:text-sm text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{circle}</span>
                        </div>
                    ))}
                    <button onClick={() => onNavigateToCircle?.("General")} className="px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 hover:text-indigo-600 hover:border-indigo-300 transition-colors">
                        + Discover
                    </button>
                </div>
            </div>

            {/* Who to Follow */}
            <div>
                 <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Who to Follow</h2>
                 <div className="space-y-4">
                     {suggestedUsers.map(u => (
                         <div key={u.id} className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                             <div 
                                className="flex items-center gap-2 cursor-pointer"
                                onClick={() => setSelectedUserProfile({
                                    ...user, 
                                    id: u.id, 
                                    name: u.name, 
                                    avatar: u.avatar, 
                                    bio: 'Recommended for you',
                                    interests: [],
                                    badges: [],
                                    coins: 0
                                })}
                             >
                                 <Avatar src={u.avatar} alt={u.name} size="sm" />
                                 <div>
                                     <p className="font-bold text-xs text-slate-900 dark:text-white hover:underline">{u.name}</p>
                                     <p className="text-xs text-slate-500">{u.role}</p>
                                 </div>
                             </div>
                             {connectedUsers.has(u.id) ? (
                                 <span className="text-xs font-bold text-green-600 flex items-center gap-1"><CheckCircle size={12} /> Sent</span>
                             ) : (
                                 <button 
                                    type="button"
                                    onClick={() => handleWidgetConnect(u.id)}
                                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                                 >
                                    Connect
                                 </button>
                             )}
                         </div>
                     ))}
                 </div>
            </div>

            {/* Sponsored Partner Widget */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Sponsored Partner</p>
                <div className="flex gap-3 items-center mb-3">
                    <img src="https://picsum.photos/id/4/100/100" className="w-12 h-12 rounded-xl object-cover" alt="Brand" />
                    <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">Creative Cloud</h4>
                        <p className="text-xs text-slate-500">Design better, faster.</p>
                    </div>
                </div>
                <Button size="sm" variant="outline" className="w-full text-xs">Try for Free</Button>
            </div>

            {/* Recommended Events */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.upcoming}</h2>
                    <button className="text-indigo-600 dark:text-indigo-400 text-sm font-medium hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                    {sidebarEvents.map(event => (
                        <div key={event.id} className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex gap-3 hover:shadow-md transition-shadow cursor-pointer">
                            <img src={event.image} alt={event.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                            <div className="flex flex-col justify-center min-w-0">
                                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">{event.category}</span>
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm leading-tight mt-0.5 truncate">{event.title}</h4>
                                <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                                    <TrendingUp size={12} /> <span>{event.attendees} going</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          </div>
      </div>
    </div>
  );
};
