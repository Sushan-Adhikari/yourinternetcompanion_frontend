
import React, { useState } from 'react';
import { User, Interest } from '../types';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { TagInput } from '../components/TagInput';
import { Avatar } from '../components/Avatar';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { enhanceBio } from '../services/geminiService';

interface OnboardingProps {
  user: User;
  onComplete: (updatedUser: Partial<User>) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ user, onComplete }) => {
  const [step, setStep] = useState(1);
  const [tempUser, setTempUser] = useState<Partial<User>>({
      name: user.name,
      bio: '',
      interests: [],
      avatar: user.avatar
  });
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else onComplete(tempUser);
  };

  const handleEnhanceBio = async () => {
      if (!tempUser.bio || !tempUser.interests) return;
      setIsEnhancing(true);
      const enhanced = await enhanceBio(tempUser.bio, tempUser.interests.map(i => i.name));
      setTempUser({ ...tempUser, bio: enhanced });
      setIsEnhancing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 md:p-10 animate-in fade-in zoom-in-95 duration-500">
            {/* Progress Bar */}
            <div className="flex gap-2 mb-8">
                {[1, 2, 3].map(s => (
                    <div key={s} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${s <= step ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
                ))}
            </div>

            {step === 1 && (
                <div className="text-center space-y-6 animate-in slide-in-from-right fade-in">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Let's set up your profile</h2>
                    <p className="text-slate-500 dark:text-slate-400">Add a photo so others can recognize you.</p>
                    
                    <div className="flex justify-center">
                        <div className="relative group cursor-pointer" onClick={() => setTempUser({...tempUser, avatar: `https://picsum.photos/seed/${Date.now()}/200/200`})}>
                            <Avatar src={tempUser.avatar} alt={tempUser.name || 'User'} size="2xl" className="w-32 h-32 text-4xl border-4 border-slate-100 dark:border-slate-800" />
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-xs font-bold">Change</span>
                            </div>
                        </div>
                    </div>

                    <Input 
                        label="Display Name" 
                        value={tempUser.name} 
                        onChange={(e) => setTempUser({...tempUser, name: e.target.value})}
                        placeholder="Your Name"
                    />

                    <Button onClick={handleNext} className="w-full" size="lg" icon={<ArrowRight size={18}/>}>Next: Your Interests</Button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6 animate-in slide-in-from-right fade-in">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">What are you into?</h2>
                        <p className="text-slate-500 dark:text-slate-400">We'll recommend circles based on these tags.</p>
                    </div>

                    <TagInput 
                        interests={tempUser.interests || []} 
                        onChange={(newInterests) => setTempUser({...tempUser, interests: newInterests})} 
                        label="Add at least 3 interests"
                    />

                    <Button 
                        onClick={handleNext} 
                        className="w-full" 
                        size="lg" 
                        icon={<ArrowRight size={18}/>}
                        disabled={(tempUser.interests?.length || 0) < 3}
                    >
                        Next: Your Bio
                    </Button>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6 animate-in slide-in-from-right fade-in">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Introduce yourself</h2>
                        <p className="text-slate-500 dark:text-slate-400">Write a short bio. Or let AI write it for you!</p>
                    </div>

                    <div className="relative">
                        <textarea 
                            className="w-full h-40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none resize-none"
                            placeholder="I love hiking on weekends and coding at night..."
                            value={tempUser.bio}
                            onChange={(e) => setTempUser({...tempUser, bio: e.target.value})}
                        />
                        <button 
                            onClick={handleEnhanceBio}
                            disabled={!tempUser.bio || isEnhancing}
                            className="absolute bottom-3 right-3 p-2 bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors flex items-center gap-1 text-xs font-bold"
                        >
                             <Sparkles size={14} className={isEnhancing ? "animate-spin" : ""} />
                             AI Magic
                        </button>
                    </div>

                    <Button onClick={handleNext} className="w-full" size="lg" icon={<Check size={18}/>}>Finish Setup</Button>
                </div>
            )}
        </div>
    </div>
  );
};
