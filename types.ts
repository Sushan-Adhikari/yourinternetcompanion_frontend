
export type ViewState = 
  | 'LANDING' 
  | 'AUTH' 
  | 'ONBOARDING'
  | 'DASHBOARD' 
  | 'DISCOVER' 
  | 'MESSAGES' 
  | 'EVENTS' 
  | 'PROFILE'
  | 'ADMIN'
  | 'NOTIFICATIONS'
  | 'SETTINGS'
  | 'ABOUT'
  | 'CAREERS'
  | 'PRIVACY'
  | 'TERMS'
  | 'COOKIE_POLICY'
  | 'CIRCLE'
  | 'ADVERTISE'
  | 'HELP';

export type AuthState = 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD' | 'OTP';

export type Language = 'en-US' | 'en-GB' | 'es' | 'fr' | 'hi';

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  avatar: string;
  bio: string;
  interests: Interest[];
  matchScore?: number; // Calculated compatibility
  location: string;
  isOnline: boolean;
  isAdmin?: boolean;
  
  // Security & Trust
  isVerified?: boolean;
  verificationStatus?: 'none' | 'pending' | 'verified' | 'rejected';
  
  // Gamification & Economy
  points: number;
  level: number;
  badges: Badge[];
  coins: number; // Virtual Currency
  
  // Profile Details
  joinedDate: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    website?: string;
  };
  language?: Language;
  savedPostIds?: string[];
  
  // Preferences
  settings?: {
    dataSaver?: boolean;
    soundEffects?: boolean;
  };
}

export interface Interest {
  id: string;
  name: string;
  category: 'Tech' | 'Art' | 'Outdoors' | 'Lifestyle' | 'Music' | 'Science' | 'Food';
  level: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  attendees: number;
  category: string;
  description?: string;
  hostId?: string;
  isSponsored?: boolean; // Revenue
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  isSystem?: boolean;
}

export interface ChatSession {
  id: string;
  user: User;
  lastMessage: string;
  unread: number;
  messages: Message[];
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'match' | 'system' | 'event';
  user?: User; 
  content: string;
  time: string;
  read: boolean;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  time: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  commentsList: Comment[];
  time: string;
  circle: string; // e.g. "Photography"
  poll?: Poll;
  isPromoted?: boolean; // Revenue
}

export interface Story {
  id: string;
  userId: string;
  userAvatar: string;
  userName: string;
  image: string;
  isSeen: boolean;
}

export interface Report {
  id: string;
  type: 'post' | 'user' | 'comment';
  targetId: string;
  reporter: string; // User ID or Name
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  timestamp: string;
}

export interface Job {
  id: string;
  title: string;
  location: string;
  type: string;
}

export interface Ad {
  id: string;
  brandName: string;
  brandLogo: string;
  content: string;
  image: string;
  ctaText: string;
  ctaLink: string;
}

export type Theme = 'light' | 'dark';
