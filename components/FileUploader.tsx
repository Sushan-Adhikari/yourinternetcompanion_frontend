
import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Wand2 } from 'lucide-react';
import { AiImageGenerator } from './AiImageGenerator';

interface FileUploaderProps {
  onFileSelect: (file: string | null) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [mode, setMode] = useState<'upload' | 'ai'>('upload');

  const handleSimulatedUpload = () => {
    // Simulate picking an image
    const mockImage = `https://picsum.photos/seed/${Date.now()}/600/400`;
    setPreview(mockImage);
    onFileSelect(mockImage);
  };

  const handleAiImage = (url: string) => {
    setPreview(url);
    onFileSelect(url);
    setMode('upload'); // Reset mode
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onFileSelect(null);
  };

  if (preview) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group h-48 md:h-64 bg-slate-100 dark:bg-slate-800">
        <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
        <button 
          onClick={handleRemove}
          className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
        {mode === 'ai' ? (
            <div className="relative">
                <button 
                    onClick={() => setMode('upload')}
                    className="absolute -top-3 -right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                    <X size={14} />
                </button>
                <AiImageGenerator onImageGenerated={handleAiImage} />
            </div>
        ) : (
            <div 
              onClick={handleSimulatedUpload}
              className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all group h-48 relative"
            >
              <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 group-hover:text-indigo-500 mb-3 transition-colors">
                <Upload size={24} />
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                Click to upload image
              </p>
              <p className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
              
              <button 
                onClick={(e) => { e.stopPropagation(); setMode('ai'); }}
                className="absolute bottom-4 right-4 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline bg-white dark:bg-slate-900 px-2 py-1 rounded-lg shadow-sm border border-indigo-100 dark:border-slate-700"
              >
                  <Wand2 size={12} /> Generate with AI
              </button>
            </div>
        )}
    </div>
  );
};
