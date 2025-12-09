
import React, { useState, memo } from 'react';
import { Post, Comment, User } from '../types';
import { Heart, MessageSquare, Share2, MoreHorizontal, Send, Flag, EyeOff, UserMinus, Copy, Check, Bookmark, Coins, Zap } from 'lucide-react';
import { UserProfileModal } from './UserProfileModal';
import { Avatar } from './Avatar';
import { VerifiedBadge } from './VerifiedBadge';
import { api } from '../services/api';

interface PostCardProps {
  post: Post;
  currentUser?: User;
  onCircleClick?: (circle: string) => void;
  onAwardXP?: (amount: number, reason: string) => void;
  onReport?: (id: string) => void;
  onMessageUser?: (userId: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (postId: string) => void;
  onBoost?: (postId: string) => void;
  onTip?: (amount: number, creatorId: string) => void;
}

const PostCardComponent: React.FC<PostCardProps> = ({ 
  post, 
  currentUser, 
  onCircleClick, 
  onAwardXP, 
  onReport, 
  onMessageUser,
  isBookmarked,
  onToggleBookmark,
  onBoost,
  onTip
}) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>(post.commentsList);
  const [showMenu, setShowMenu] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [isConnectSent, setIsConnectSent] = useState(false);
  const [showTipMenu, setShowTipMenu] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Poll State
  const [pollData, setPollData] = useState(post.poll);
  const [hasVoted, setHasVoted] = useState(false);

  const playLikeSound = () => {
      try {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3");
        audio.volume = 0.2;
        audio.play().catch(() => {
            // Auto-play restrictions or network error, ignore safely
        });
      } catch (e) {
          // Ignore audio errors
      }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    playLikeSound();

    if (liked) {
      setLikeCount(prev => prev - 1);
    } else {
      setLikeCount(prev => prev + 1);
      onAwardXP?.(2, "Liked a post");
    }
    setLiked(!liked);
    api.posts.like(post.id);
  };

  const handlePostComment = async () => {
    if (!commentText.trim() || isSubmittingComment) return;
    
    setIsSubmittingComment(true);
    try {
        const newComment = await api.posts.comment(post.id, commentText);
        setComments([...comments, newComment]);
        setCommentText('');
        onAwardXP?.(5, "Commented on post");
    } catch (e) {
        console.error("Failed to post comment");
    } finally {
        setIsSubmittingComment(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        e.preventDefault(); // Prevent form submission
        e.stopPropagation();
        handlePostComment();
    }
  };

  const handleShare = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      navigator.clipboard.writeText(`https://yourinternetcompanion.app/post/${post.id}`);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
      onAwardXP?.(10, "Shared a post");
  };

  const handleMenuAction = (e: React.MouseEvent, action: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (action === 'report') {
        onReport?.(post.id);
    } else if (action === 'boost') {
        onBoost?.(post.id);
    }
    setShowMenu(false);
  };

  const handleConnect = () => {
      setIsConnectSent(true);
      setShowUserProfile(false);
      setShowShareToast(true); 
  };

  const handleVote = async (e: React.MouseEvent<HTMLDivElement, MouseEvent>, optionId: string) => {
      e.stopPropagation();
      e.preventDefault();
      
      if (hasVoted || !pollData) return;
      
      // Optimistic Update
      const updatedOptions = pollData.options.map(opt => 
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
      );
      setPollData({ ...pollData, options: updatedOptions, totalVotes: pollData.totalVotes + 1 });
      setHasVoted(true);
      onAwardXP?.(5, "Voted in Poll");

      // API Call
      try {
          await api.posts.vote(pollData.id, optionId);
      } catch (e) {
          console.error("Failed to vote");
      }
  };

  const handleTip = (e: React.MouseEvent, amount: number) => {
      e.preventDefault();
      e.stopPropagation();
      onTip?.(amount, post.author.id);
      setShowTipMenu(false);
  };

  const handleToggleComments = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setShowComments(!showComments);
  };

  const handleToggleMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setShowMenu(!showMenu);
  };

  const handleToggleTipMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setShowTipMenu(!showTipMenu);
  };

  const handleBookmarkClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onToggleBookmark?.(post.id);
  };

  const isOwnPost = currentUser?.id === post.author.id;

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 shadow-sm border ${post.isPromoted ? 'border-amber-300 dark:border-amber-700 shadow-amber-100 dark:shadow-none' : 'border-slate-100 dark:border-slate-800'} animate-in fade-in duration-500 relative`}>
      
      {/* User Profile Modal */}
      <UserProfileModal 
        user={post.author} 
        isOpen={showUserProfile} 
        onClose={() => setShowUserProfile(false)} 
        onMessage={(userId) => { setShowUserProfile(false); onMessageUser?.(userId); }}
        onConnect={!isConnectSent ? handleConnect : undefined}
      />

      {/* Share Toast */}
      {showShareToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-4 py-2 rounded-full text-sm font-medium z-20 flex items-center gap-2 animate-in fade-in zoom-in duration-200 shadow-lg">
              <Check size={16} /> {isConnectSent ? "Request Sent!" : "Link Copied!"}
          </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-start mb-4 relative">
        <div className="flex items-center gap-3">
          <Avatar 
            src={post.author.avatar} 
            alt={post.author.name} 
            size="lg"
            onClick={(e) => { e.stopPropagation(); setShowUserProfile(true); }}
            className="cursor-pointer"
          />
          <div>
            <div className="flex items-center gap-1">
                <h4 
                    onClick={(e) => { e.stopPropagation(); setShowUserProfile(true); }}
                    className="font-bold text-slate-900 dark:text-white text-sm md:text-base cursor-pointer hover:underline"
                >
                    {post.author.name}
                </h4>
                {post.author.isVerified && <VerifiedBadge size={14} />}
                {post.isPromoted && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Promoted</span>}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{post.time}</span>
              <span>•</span>
              <span 
                onClick={(e) => { e.stopPropagation(); onCircleClick?.(post.circle); }}
                className="text-indigo-600 dark:text-indigo-400 font-medium cursor-pointer hover:underline"
              >
                {post.circle}
              </span>
            </div>
          </div>
        </div>
        <div className="relative">
            <button 
                type="button"
                onClick={handleToggleMenu}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
                <MoreHorizontal size={20} />
            </button>
            {/* Context Menu */}
            {showMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-10 overflow-hidden animate-in fade-in zoom-in duration-100 origin-top-right">
                    {isOwnPost && !post.isPromoted && (
                         <button type="button" onClick={(e) => handleMenuAction(e, 'boost')} className="w-full text-left px-4 py-3 text-sm text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 flex items-center gap-2 font-medium">
                            <Zap size={16} /> Boost Post (50 Coins)
                        </button>
                    )}
                    <button type="button" onClick={(e) => handleMenuAction(e, 'hide')} className="w-full text-left px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                        <EyeOff size={16} /> Not interested
                    </button>
                    <button type="button" onClick={(e) => handleMenuAction(e, 'unfollow')} className="w-full text-left px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                        <UserMinus size={16} /> Unfollow Author
                    </button>
                    <button type="button" onClick={handleShare} className="w-full text-left px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                        <Copy size={16} /> Copy Link
                    </button>
                    <div className="h-px bg-slate-100 dark:bg-slate-700 mx-2"></div>
                    <button type="button" onClick={(e) => handleMenuAction(e, 'report')} className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                        <Flag size={16} /> Report Post
                    </button>
                </div>
            )}
            {/* Backdrop for menu */}
            {showMenu && <div className="fixed inset-0 z-0" onClick={() => setShowMenu(false)}></div>}
        </div>
      </div>

      <p className="text-slate-700 dark:text-slate-300 text-sm md:text-base leading-relaxed mb-4">
        {post.content}
      </p>

      {/* Poll Rendering */}
      {pollData && (
          <div className="mb-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
              <h5 className="font-bold text-slate-900 dark:text-white mb-3 text-sm">{pollData.question}</h5>
              <div className="space-y-2">
                  {pollData.options.map(option => {
                      const percentage = pollData.totalVotes > 0 ? Math.round((option.votes / pollData.totalVotes) * 100) : 0;
                      return (
                          <div 
                            key={option.id}
                            onClick={(e) => handleVote(e, option.id)} 
                            className={`relative h-10 rounded-xl overflow-hidden cursor-pointer border transition-colors ${hasVoted ? 'border-transparent bg-slate-200 dark:bg-slate-700' : 'border-indigo-100 bg-white hover:border-indigo-300 dark:bg-slate-900 dark:border-slate-600'}`}
                          >
                              {/* Progress Bar */}
                              {hasVoted && (
                                  <div 
                                    className="absolute inset-y-0 left-0 bg-indigo-200 dark:bg-indigo-900/50 transition-all duration-500"
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                              )}
                              <div className="absolute inset-0 flex items-center justify-between px-4 z-10">
                                  <span className={`text-sm font-medium ${hasVoted ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>{option.text}</span>
                                  {hasVoted && <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{percentage}%</span>}
                              </div>
                          </div>
                      );
                  })}
              </div>
              <p className="text-xs text-slate-500 mt-2">{pollData.totalVotes} votes • {hasVoted ? "You voted" : "Tap to vote"}</p>
          </div>
      )}

      {post.image && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <img src={post.image} alt="Post content" className="w-full h-full object-cover max-h-[400px]" />
        </div>
      )}

      <div className="flex items-center gap-4 md:gap-6 pt-2 border-t border-slate-50 dark:border-slate-800">
        <button 
          type="button"
          onClick={handleLike}
          className={`flex items-center gap-2 text-sm font-medium transition-all active:scale-90 ${liked ? 'text-pink-600' : 'text-slate-500 dark:text-slate-400 hover:text-pink-500'}`}
        >
          <Heart size={20} fill={liked ? "currentColor" : "none"} className={liked ? "animate-in zoom-in duration-200" : ""} />
          <span>{likeCount}</span>
        </button>
        
        <button 
            type="button"
            onClick={handleToggleComments}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${showComments ? 'text-indigo-600' : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
        >
          <MessageSquare size={20} />
          <span>{comments.length}</span>
        </button>

        {!isOwnPost && (
            <div className="relative">
                <button 
                    type="button"
                    onClick={handleToggleTipMenu}
                    className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-amber-500 transition-colors"
                >
                    <Coins size={20} />
                    <span className="hidden md:inline">Gift</span>
                </button>
                {showTipMenu && (
                    <>
                        <div className="fixed inset-0 z-0" onClick={() => setShowTipMenu(false)}></div>
                        <div className="absolute left-0 bottom-full mb-2 bg-white dark:bg-slate-800 shadow-xl rounded-xl p-2 flex gap-2 border border-slate-100 dark:border-slate-700 z-10 animate-in slide-in-from-bottom-2 fade-in">
                            {[10, 50, 100].map(amount => (
                                <button 
                                    key={amount} 
                                    type="button"
                                    onClick={(e) => handleTip(e, amount)}
                                    className="px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
                                >
                                    {amount}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
        )}

        {onToggleBookmark && (
          <button 
            type="button"
            onClick={handleBookmarkClick}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ml-auto ${isBookmarked ? 'text-indigo-600' : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
          >
            <Bookmark size={20} fill={isBookmarked ? "currentColor" : "none"} />
          </button>
        )}

        <button 
            type="button"
            onClick={handleShare}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <Share2 size={20} />
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
          <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800 space-y-4 animate-in slide-in-from-top-2">
              <div className="max-h-60 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 pr-2">
                  {comments.length === 0 ? (
                      <p className="text-center text-sm text-slate-400 py-2">No comments yet. Be the first!</p>
                  ) : (
                      comments.map(comment => (
                          <div key={comment.id} className="flex gap-3">
                              <Avatar src={comment.authorAvatar} alt={comment.authorName} size="sm" />
                              <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 rounded-2xl rounded-tl-none p-3">
                                  <div className="flex justify-between items-baseline mb-1">
                                      <span className="font-bold text-xs text-slate-900 dark:text-white">{comment.authorName}</span>
                                      <span className="text-[10px] text-slate-400">{comment.time}</span>
                                  </div>
                                  <p className="text-sm text-slate-600 dark:text-slate-300">{comment.text}</p>
                              </div>
                          </div>
                      ))
                  )}
              </div>

              {/* Comment Input */}
              <div className="flex items-center gap-3 pt-2">
                   <Avatar src={currentUser?.avatar} alt={currentUser?.name || "Me"} size="sm" />
                   <div className="flex-1 relative">
                       <input 
                            type="text" 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Write a comment..."
                            disabled={isSubmittingComment}
                            className="w-full bg-slate-100 dark:bg-slate-800 rounded-full py-2 pl-4 pr-10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none transition-all placeholder-slate-400 disabled:opacity-50"
                        />
                        <button 
                            type="button"
                            onClick={handlePostComment}
                            disabled={!commentText.trim() || isSubmittingComment}
                            className="absolute right-1 top-1 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send size={14} />
                        </button>
                   </div>
              </div>
          </div>
      )}
    </div>
  );
};

export const PostCard = memo(PostCardComponent);
