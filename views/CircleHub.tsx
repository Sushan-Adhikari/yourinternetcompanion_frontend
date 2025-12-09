
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Zap, TrendingUp, MessageSquare, Check, List } from 'lucide-react';
import { Button } from '../components/Button';
import { PostCard } from '../components/PostCard';
import { Post, User } from '../types';
import { ToastType } from '../components/Toast';
import { Avatar } from '../components/Avatar';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { UserProfileModal } from '../components/UserProfileModal';
import { api } from '../services/api';
import { Skeleton } from '../components/Skeleton';

interface CircleHubProps {
  circleName: string;
  onBack: () => void;
  currentUser: User;
  onShowToast?: (message: string, type: ToastType) => void;
}

export const CircleHub: React.FC<CircleHubProps> = ({ circleName, onBack, currentUser, onShowToast }) => {
  const [circlePosts, setCirclePosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isJoined, setIsJoined] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'members'>('posts');
  const [selectedUserProfile, setSelectedUserProfile] = useState<User | null>(null);

  // Stats (simulated)
  const memberCount = 1240;
  const activeNow = 142;

  useEffect(() => {
      const fetchData = async () => {
          setLoading(true);
          try {
              const [postsData, membersData] = await Promise.all([
                  api.posts.getByCircle(circleName),
                  api.circles.getMembers(circleName)
              ]);
              setCirclePosts(postsData);
              setMembers(membersData);
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      fetchData();
  }, [circleName]);

  const handleJoinToggle = async () => {
    // Optimistic UI
    const newState = !isJoined;
    setIsJoined(newState);
    
    try {
        await api.circles.join(circleName);
        if (newState) {
            onShowToast?.(`You joined the ${circleName} circle!`, "success");
        } else {
            onShowToast?.(`You left the ${circleName} circle.`, "info");
        }
    } catch (e) {
        setIsJoined(!newState); // Revert
    }
  };

  const handleCopyLink = () => {
      navigator.clipboard.writeText(`https://yourinternetcompanion.app/circle/${circleName}`);
      onShowToast?.("Invite link copied to clipboard!", "success");
  };

  const handleConnect = async () => {
      if (!selectedUserProfile) return;
      try {
          await api.users.connect(selectedUserProfile.id);
          onShowToast?.("Connection request sent!", "success");
          setSelectedUserProfile(null);
      } catch (e) {
          onShowToast?.("Failed to send request", "error");
      }
  };

  if (loading) {
      return (
          <div className="p-10 max-w-7xl mx-auto w-full space-y-8">
              <Skeleton height={200} variant="rectangular" />
              <div className="grid grid-cols-3 gap-8">
                  <div className="col-span-2 space-y-4">
                      <Skeleton height={200} variant="rectangular" />
                      <Skeleton height={200} variant="rectangular" />
                  </div>
                  <div className="space-y-4">
                      <Skeleton height={150} variant="rectangular" />
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="p-4 md:p-8 xl:p-10 max-w-7xl mx-auto w-full animate-in fade-in">
      {/* Profile Modal */}
      <UserProfileModal 
        user={selectedUserProfile} 
        isOpen={!!selectedUserProfile} 
        onClose={() => setSelectedUserProfile(null)} 
        onConnect={handleConnect}
        onMessage={(userId) => { 
            setSelectedUserProfile(null); 
            onShowToast?.("Starting chat...", "info");
        }}
      />

      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white mb-6 transition-colors">
          <ArrowLeft size={20} /> Back to Dashboard
      </button>

      {/* Hero Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 dark:border-slate-800 mb-8 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
         
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                 <div className="flex items-center gap-3 mb-2">
                     <span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                         Circle Hub
                     </span>
                 </div>
                 <h1 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">{circleName}</h1>
                 <p className="text-slate-600 dark:text-slate-400 max-w-xl text-lg">
                    A community for {circleName} enthusiasts to share ideas, ask questions, and connect.
                 </p>
             </div>
             
             <div className="flex flex-col gap-3 shrink-0">
                 <Button 
                    size="lg" 
                    icon={isJoined ? <Check size={18}/> : <Zap size={18} />}
                    variant={isJoined ? 'outline' : 'primary'}
                    className={isJoined ? 'border-green-500 text-green-600 hover:bg-green-50' : ''}
                    onClick={handleJoinToggle}
                 >
                    {isJoined ? 'Joined' : 'Join Circle'}
                 </Button>
                 <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
                     <span className="flex items-center gap-1"><Users size={16}/> {(memberCount + (isJoined ? 1 : 0)).toLocaleString()} Members</span>
                     <span className="flex items-center gap-1 text-green-600"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> {activeNow} Online</span>
                 </div>
             </div>
         </div>
      </div>

      <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <button 
            onClick={() => setActiveTab('posts')}
            className={`pb-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'posts' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
             <MessageSquare size={16} /> Discussions
          </button>
          <button 
            onClick={() => setActiveTab('members')}
            className={`pb-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'members' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
             <Users size={16} /> Members
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
              
              {activeTab === 'posts' && (
                  <>
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Latest Discussions</h2>
                        <select className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm px-3 py-1 outline-none focus:border-indigo-500">
                            <option>Trending</option>
                            <option>Recent</option>
                            <option>Top All Time</option>
                        </select>
                    </div>

                    {circlePosts.length > 0 ? (
                        circlePosts.map(post => (
                            <PostCard key={post.id} post={post} currentUser={currentUser} />
                        ))
                    ) : (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-100 dark:border-slate-800">
                            <MessageSquare size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No posts yet</h3>
                            <p className="text-slate-500 dark:text-slate-400">Be the first to start a discussion in {circleName}!</p>
                        </div>
                    )}
                  </>
              )}

              {activeTab === 'members' && (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Top Contributors</h2>
                      <div className="grid sm:grid-cols-2 gap-4">
                          {members.map((user, i) => (
                              <div 
                                key={user.id + i} 
                                onClick={() => setSelectedUserProfile(user)}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                  <Avatar src={user.avatar} alt={user.name} size="md" isOnline={user.isOnline} />
                                  <div>
                                      <p className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1">
                                          {user.name}
                                          {user.isVerified && <VerifiedBadge size={14}/>}
                                      </p>
                                      <p className="text-xs text-slate-500">{user.location}</p>
                                  </div>
                                  <div className="ml-auto">
                                     <span className="text-xs font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-full">Lvl {user.level}</span>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                      <TrendingUp size={18} className="text-indigo-500"/> Trending Topics
                  </h3>
                  <div className="space-y-3">
                      {['#BeginnerTips', '#Showcase', '#HelpNeeded', '#WeeklyChallenge'].map(tag => (
                          <div key={tag} className="flex justify-between items-center group cursor-pointer">
                              <span className="text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{tag}</span>
                              <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-slate-500">24 posts</span>
                          </div>
                      ))}
                  </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white">
                  <h3 className="font-bold text-lg mb-2">Invite Friends</h3>
                  <p className="text-indigo-100 text-sm mb-4">Grow this circle by inviting people who share your passion.</p>
                  <Button 
                    size="sm" 
                    className="w-full bg-white !text-indigo-600 font-bold hover:bg-indigo-50 border-none"
                    onClick={handleCopyLink}
                  >
                    Copy Invite Link
                  </Button>
              </div>
          </div>
      </div>
    </div>
  );
};
