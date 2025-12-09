
import React from 'react';
import { Ad } from '../types';
import { ExternalLink } from 'lucide-react';
import { Button } from './Button';

interface SponsoredCardProps {
  ad: Ad;
}

export const SponsoredCard: React.FC<SponsoredCardProps> = ({ ad }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
        <div className="absolute top-0 right-0 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 px-2 py-1 rounded-bl-xl z-10">
            Sponsored
        </div>
        <div className="flex items-center gap-3 mb-3">
            <img src={ad.brandLogo} alt={ad.brandName} className="w-10 h-10 rounded-xl object-cover" />
            <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{ad.brandName}</h4>
                <p className="text-xs text-slate-500">Promoted</p>
            </div>
        </div>
        <p className="text-slate-700 dark:text-slate-300 text-sm mb-4">{ad.content}</p>
        {ad.image && (
            <div className="rounded-2xl overflow-hidden mb-4">
                <img src={ad.image} alt="Ad" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
        )}
        <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Ads help support YIC</span>
            <Button size="sm" variant="outline" onClick={() => window.open(ad.ctaLink, '_blank')} icon={<ExternalLink size={14} />}>
                {ad.ctaText}
            </Button>
        </div>
    </div>
  );
};
