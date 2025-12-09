
import React, { useState, useEffect } from 'react';
import { Bell, Heart, MessageCircle, Calendar, Zap } from 'lucide-react';
import { Button } from '../components/Button';
import { api } from '../services/api';
import { Notification } from '../types';
import { Skeleton } from '../components/Skeleton';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const loadNotifications = async () => {
          try {
              const data = await api.notifications.getAll();
              setNotifications(data);
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      await api.notifications.markAllRead();
  };

  if (loading) {
      return (
          <div className="p-4 md:p-8 space-y-4 max-w-4xl mx-auto w-full">
              <Skeleton width={200} height={32} className="mb-4" />
              {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} width="100%" height={80} variant="rectangular" />
              ))}
          </div>
      );
  }

  return (
    <div className="p-4 md:p-8 xl:p-10 space-y-6 max-w-4xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Notifications</h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1">Stay updated with your circles.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-indigo-600 dark:text-indigo-400">Mark all as read</Button>
      </div>

      <div className="space-y-3">
        {notifications.map(notif => (
          <div key={notif.id} className={`flex gap-4 p-4 rounded-2xl border transition-all ${notif.read ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800' : 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/50'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
              notif.type === 'like' ? 'bg-pink-100 text-pink-600 dark:bg-pink-900/30' :
              notif.type === 'match' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30' :
              notif.type === 'event' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30' :
              'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}>
              {notif.type === 'like' && <Heart size={20} fill="currentColor" />}
              {notif.type === 'match' && <Zap size={20} fill="currentColor" />}
              {notif.type === 'comment' && <MessageCircle size={20} />}
              {notif.type === 'event' && <Calendar size={20} />}
              {notif.type === 'system' && <Bell size={20} />}
            </div>
            
            <div className="flex-1">
              <p className="text-slate-900 dark:text-white text-sm md:text-base leading-relaxed">
                {notif.user && <span className="font-bold">{notif.user.name} </span>}
                {notif.content}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{notif.time}</p>
            </div>

            {!notif.read && (
              <div className="w-3 h-3 rounded-full bg-indigo-600 mt-2 shrink-0"></div>
            )}
          </div>
        ))}
      </div>
      
      {notifications.length === 0 && (
          <div className="text-center py-20 text-slate-400">
              <Bell size={48} className="mx-auto mb-4 opacity-50" />
              <p>No new notifications</p>
          </div>
      )}
    </div>
  );
};
