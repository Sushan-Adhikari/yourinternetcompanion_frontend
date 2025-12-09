
import React from 'react';
import { BadgeCheck } from 'lucide-react';

interface VerifiedBadgeProps {
  size?: number;
  className?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({ size = 16, className = '' }) => {
  return (
    <div className={`inline-flex items-center justify-center text-blue-500 ${className}`} title="Verified Account">
        <BadgeCheck size={size} fill="currentColor" className="text-white bg-blue-500 rounded-full" />
    </div>
  );
};
