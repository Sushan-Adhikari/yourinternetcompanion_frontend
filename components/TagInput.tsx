import React, { useState } from 'react';
import { X, Plus, Hash } from 'lucide-react';
import { Interest } from '../types';

interface TagInputProps {
  interests: Interest[];
  onChange: (interests: Interest[]) => void;
  label?: string;
}

export const TagInput: React.FC<TagInputProps> = ({ interests, onChange, label }) => {
  const [inputValue, setInputValue] = useState('');
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue.trim());
    }
  };

  const addTag = (name: string) => {
    if (interests.some(i => i.name.toLowerCase() === name.toLowerCase())) {
        setInputValue('');
        return;
    }

    const newInterest: Interest = {
      id: Date.now().toString(),
      name: name,
      category: 'Lifestyle', // Default
      level: 'Beginner'
    };
    
    onChange([...interests, newInterest]);
    setInputValue('');
  };

  const removeTag = (id: string) => {
    onChange(interests.filter(i => i.id !== id));
  };

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>}
      
      <div className="flex flex-wrap gap-2 mb-3">
        {interests.map((interest) => (
          <span 
            key={interest.id} 
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800"
          >
            {interest.name}
            <button 
              type="button"
              onClick={() => removeTag(interest.id)}
              className="hover:bg-indigo-200 dark:hover:bg-indigo-800 rounded-full p-0.5 transition-colors"
            >
              <X size={14} />
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Hash size={16} />
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add an interest (e.g. Sourdough Baking) and press Enter"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 pl-10 pr-12 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 focus:outline-none transition-all"
        />
        <button 
            type="button"
            onClick={() => inputValue && addTag(inputValue)}
            className="absolute right-2 top-2 p-1 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-lg hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 transition-colors"
        >
            <Plus size={18} />
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
        Specific tags help our AI find better matches for you.
      </p>
    </div>
  );
};