
import React from 'react';
import { User } from '../types';
import { Modal } from './Modal';
import { MapPin, Calendar, MessageCircle, UserPlus, Award } from 'lucide-react';
import { Button } from './Button';
import { Avatar } from './Avatar';

interface UserProfileModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onConnect?: () => void;
  onMessage?: (userId: string) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, isOpen, onClose, onConnect, onMessage }) => {
  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Profile" size="md">
        <div className="text-center">
            <div className="relative inline-block mb-4">
                <Avatar 
                    src={user.avatar} 
                    alt={user.name} 
                    size="2xl" 
                    isOnline={user.isOnline} 
                    className="border-4 border-white dark:border-slate-800 shadow-lg"
                />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <div className="flex justify-center items-center gap-3 text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">
                <span className="flex items-center gap-1"><MapPin size={14} /> {user.location}</span>
                <span className="flex items-center gap-1"><Calendar size={14} /> Joined {user.joinedDate}</span>
            </div>

            <p className="text-slate-600 dark:text-slate-300 mb-6 px-4 leading-relaxed">
                "{user.bio}"
            </p>

            <div className="flex justify-center gap-3 mb-8">
                 <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl">
                     <p className="text-xs font-bold text-slate-400 uppercase">Level</p>
                     <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">{user.level}</p>
                 </div>
                 <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl">
                     <p className="text-xs font-bold text-slate-400 uppercase">Points</p>
                     <p className="font-bold text-amber-500 text-lg">{user.points}</p>
                 </div>
                 <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl">
                     <p className="text-xs font-bold text-slate-400 uppercase">Badges</p>
                     <p className="font-bold text-pink-500 text-lg">{user.badges.length}</p>
                 </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center mb-8">
                {user.interests.map(i => (
                    <span key={i.id} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300">
                        {i.name}
                    </span>
                ))}
            </div>

            <div className="flex gap-4">
                <Button className="flex-1" onClick={onConnect} icon={<UserPlus size={18}/>}>Connect</Button>
                <Button 
                    variant="outline" 
                    className="flex-1" 
                    icon={<MessageCircle size={18}/>}
                    onClick={() => onMessage?.(user.id)}
                >
                    Message
                </Button>
            </div>
        </div>
    </Modal>
  );
};
