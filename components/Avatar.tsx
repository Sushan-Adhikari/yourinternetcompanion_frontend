import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  isOnline?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  alt, 
  size = 'md', 
  isOnline, 
  className = '',
  onClick 
}) => {
  const [error, setError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-24 h-24 text-xl',
    '2xl': 'w-32 h-32 text-3xl',
    'full': 'w-full h-full text-base',
  };

  const statusSizeClasses = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-5 h-5',
    '2xl': 'w-6 h-6',
    'full': 'w-3 h-3',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div 
      className={`relative inline-block shrink-0 ${className} ${onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`} 
      onClick={onClick}
    >
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm`}>
        {src && !error ? (
          <img 
            src={src} 
            alt={alt} 
            className="w-full h-full object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <span className="font-bold text-indigo-600 dark:text-indigo-400 select-none">
            {getInitials(alt)}
          </span>
        )}
      </div>
      {isOnline && (
        <span className={`absolute bottom-0 right-0 rounded-full bg-green-500 border-2 border-white dark:border-slate-900 ${statusSizeClasses[size]}`}></span>
      )}
    </div>
  );
};