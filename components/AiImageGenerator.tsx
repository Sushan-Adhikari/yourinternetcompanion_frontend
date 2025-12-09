
import React, { useState } from 'react';
import { Wand2, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';
import { generateImagePrompt } from '../services/geminiService';

interface AiImageGeneratorProps {
  onImageGenerated: (url: string) => void;
}

export const AiImageGenerator: React.FC<AiImageGeneratorProps> = ({ onImageGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const url = await generateImagePrompt(prompt);
      onImageGenerated(url);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-4 border border-indigo-100 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-3 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
        <Wand2 size={16} />
        <span>AI Image Creator</span>
      </div>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe an image (e.g., 'Cyberpunk cat')"
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
        />
        <Button 
          size="sm" 
          onClick={handleGenerate} 
          disabled={!prompt.trim() || isGenerating}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : 'Generate'}
        </Button>
      </div>
    </div>
  );
};
