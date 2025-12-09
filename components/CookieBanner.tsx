
import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Cookie, X } from 'lucide-react';
import { storageService } from '../services/storage';

export const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already consented
    const hasConsented = storageService.getCookieConsent();
    if (!hasConsented) {
      // Small delay for better UX
      setTimeout(() => setIsVisible(true), 1500);
    }
  }, []);

  const handleAccept = () => {
    storageService.saveCookieConsent(true);
    setIsVisible(false);
  };

  const handleDecline = () => {
    // In a real app, this would disable non-essential cookies
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 animate-in slide-in-from-bottom-10 fade-in duration-500">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center">
        
        <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-2xl shrink-0 text-indigo-600 dark:text-indigo-400">
            <Cookie size={32} />
        </div>

        <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">We value your privacy</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.
                Read our <button className="text-indigo-600 dark:text-indigo-400 underline hover:text-indigo-700">Cookie Policy</button>.
            </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
            <Button variant="outline" onClick={handleDecline} className="flex-1 md:flex-none justify-center">Decline</Button>
            <Button onClick={handleAccept} className="flex-1 md:flex-none justify-center">Accept All</Button>
        </div>
      </div>
    </div>
  );
};
