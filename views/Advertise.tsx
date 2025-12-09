
import React, { useState } from 'react';
import { ArrowLeft, TrendingUp, Users, Target, Mail, CheckCircle } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ViewState } from '../types';

interface AdvertiseProps {
  onBack: () => void;
}

export const Advertise: React.FC<AdvertiseProps> = ({ onBack }) => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle size={40} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Request Sent!</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-md mb-8">
            Thanks for your interest in advertising with YourInternetCompanion. Our partnerships team will be in touch within 24 hours.
        </p>
        <Button onClick={onBack}>Back to App</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <nav className="p-4 md:p-6 max-w-7xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 dark:hover:text-white transition-colors font-medium">
            <ArrowLeft size={20} /> Back
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center mb-20">
            <div>
                <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                    <TrendingUp size={14} /> For Businesses
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
                    Reach engaged <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">niche communities.</span>
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                    Don't waste budget on broad targeting. Place your brand directly inside active, interest-based circles where your ideal customers are already engaged.
                </p>
                <div className="grid sm:grid-cols-2 gap-6 mb-8">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <Users className="text-indigo-600 mb-2" size={24} />
                        <h4 className="font-bold text-slate-900 dark:text-white text-lg">High Intent</h4>
                        <p className="text-sm text-slate-500">Users actively discussing specific topics.</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <Target className="text-pink-600 mb-2" size={24} />
                        <h4 className="font-bold text-slate-900 dark:text-white text-lg">Precision</h4>
                        <p className="text-sm text-slate-500">Target by hobby, skill level, and location.</p>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Inquire about Partnership</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <Input label="First Name" placeholder="Jane" required />
                        <Input label="Last Name" placeholder="Doe" required />
                    </div>
                    <Input label="Work Email" type="email" placeholder="jane@company.com" icon={<Mail size={18}/>} required />
                    <Input label="Company Website" placeholder="https://company.com" required />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Budget Range (Monthly)</label>
                        <select className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 outline-none focus:ring-2 focus:ring-indigo-500">
                            <option>Under $1,000</option>
                            <option>$1,000 - $5,000</option>
                            <option>$5,000 - $20,000</option>
                            <option>$20,000+</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Message</label>
                        <textarea className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 h-32 resize-none outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Tell us about your campaign goals..."></textarea>
                    </div>
                    <Button size="lg" className="w-full">Submit Inquiry</Button>
                </form>
            </div>
        </div>
      </main>
    </div>
  );
};
