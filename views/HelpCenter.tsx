
import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, MessageCircle, Mail, FileQuestion, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

interface HelpCenterProps {
  onBack: () => void;
}

export const HelpCenter: React.FC<HelpCenterProps> = ({ onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const faqs = [
    {
      id: '1',
      question: "How does the matching algorithm work?",
      answer: "Our AI analyzes your selected interests, bio, and activity patterns to suggest users with high compatibility scores. The more you use the app, the better your matches become."
    },
    {
      id: '2',
      question: "How do I verify my account?",
      answer: "Go to Settings > Security & Verification. You'll need to upload a government-issued ID. Our team typically reviews requests within 24-48 hours."
    },
    {
      id: '3',
      question: "Can I create my own Circle?",
      answer: "Currently, Circles are managed by the platform to ensure quality. However, you can request a new Circle via the 'Contact Us' form or by reaching out to an admin."
    },
    {
      id: '4',
      question: "What are Coins used for?",
      answer: "Coins are a virtual currency used to boost your posts to the top of the feed or send gifts to other users to show appreciation."
    },
    {
      id: '5',
      question: "How do I delete my account?",
      answer: "You can permanently delete your account in Settings > Privacy > Danger Zone. Please note this action is irreversible."
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="bg-indigo-600 pb-24 pt-8 px-4 md:px-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-4xl mx-auto relative z-10">
            <button onClick={onBack} className="flex items-center gap-2 text-indigo-100 hover:text-white mb-8 transition-colors">
                <ArrowLeft size={20} /> Back
            </button>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 text-center">How can we help you?</h1>
            <div className="max-w-lg mx-auto relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search size={20} />
                </div>
                <input 
                    type="text"
                    placeholder="Search for answers..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border-none outline-none focus:ring-4 focus:ring-indigo-400/50 shadow-lg text-slate-900"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 -mt-12 pb-20 relative z-20">
          <div className="grid md:grid-cols-3 gap-4 mb-12">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 text-center hover:-translate-y-1 transition-transform cursor-pointer">
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileQuestion size={24} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1">Guides</h3>
                  <p className="text-sm text-slate-500">Learn how to use features</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 text-center hover:-translate-y-1 transition-transform cursor-pointer">
                  <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageCircle size={24} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1">Community</h3>
                  <p className="text-sm text-slate-500">Ask the community</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 text-center hover:-translate-y-1 transition-transform cursor-pointer">
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail size={24} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1">Contact Support</h3>
                  <p className="text-sm text-slate-500">Get direct help</p>
              </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
              {filteredFaqs.map(faq => (
                  <div key={faq.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                      <button 
                        onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                        className="w-full flex items-center justify-between p-5 text-left font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                          {faq.question}
                          {expandedFaq === faq.id ? <ChevronUp size={20} className="text-indigo-600" /> : <ChevronDown size={20} className="text-slate-400" />}
                      </button>
                      {expandedFaq === faq.id && (
                          <div className="px-5 pb-5 text-slate-600 dark:text-slate-400 text-sm leading-relaxed animate-in slide-in-from-top-2">
                              {faq.answer}
                          </div>
                      )}
                  </div>
              ))}
              {filteredFaqs.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                      No results found for "{searchQuery}"
                  </div>
              )}
          </div>

          <div className="mt-12 bg-slate-100 dark:bg-slate-800 rounded-3xl p-8 text-center">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Still need help?</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Our team is available 24/7 to assist you.</p>
              <Button onClick={() => window.location.href = 'mailto:support@yic.app'}>Contact Us</Button>
          </div>
      </div>
    </div>
  );
};
