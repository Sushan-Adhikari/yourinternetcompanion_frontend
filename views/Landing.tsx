
import React from 'react';
import { Hexagon, Users, Zap, Heart, Camera, Code, Music, Tent, Coffee, ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';
import { ViewState } from '../types';

interface LandingProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onNavigate: (view: ViewState) => void;
}

export const Landing: React.FC<LandingProps> = ({ onGetStarted, onLogin, onNavigate }) => {
  
  const scrollToCircles = () => {
    const element = document.getElementById('featured-circles');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-x-hidden flex flex-col">
      {/* Header */}
      <nav className="flex justify-between items-center p-4 md:p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shrink-0">
            <Hexagon fill="currentColor" size={20} />
          </div>
          <span className="font-bold text-lg md:text-xl text-slate-900 dark:text-white leading-tight">YourInternet<br className="hidden md:inline"/>Companion</span>
        </div>
        <div className="flex gap-2 md:gap-4 shrink-0">
          <Button variant="ghost" size="sm" onClick={onLogin} className="dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800">Log in</Button>
          <Button size="sm" onClick={onGetStarted}>Join Now</Button>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-24 text-center">
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight leading-[1.1]">
            Find your people,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">fuel your passion.</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            The ultimate social companion for finding circles, hobbies, and meaningful connections using AI-driven matching.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-20 px-4 w-full sm:w-auto">
            <Button size="lg" onClick={onGetStarted} className="w-full sm:w-auto px-8 shadow-indigo-200 dark:shadow-indigo-900/20 shadow-xl translate-y-0 hover:-translate-y-1 transition-transform">Get Started Free</Button>
            <Button size="lg" variant="outline" onClick={scrollToCircles} className="w-full sm:w-auto px-8 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Explore Circles</Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 text-left px-2 mb-24">
            <FeatureCard 
                icon={<Users className="text-indigo-600 dark:text-indigo-400" size={32} />}
                title="Interest-Based Circles"
                desc="Don't get lost in the noise. Join micro-communities dedicated to exactly what you care about."
            />
            <FeatureCard 
                icon={<Zap className="text-amber-500" size={32} />}
                title="AI Matchmaking"
                desc="Our advanced engine suggests connections based on deep compatibility, not just location."
            />
            <FeatureCard 
                icon={<Heart className="text-rose-500" size={32} />}
                title="Meaningful Events"
                desc="From photo walks to coding jams, find real-world meetups happening near you."
            />
            </div>
        </section>

        {/* Featured Circles Section */}
        <section id="featured-circles" className="py-16 md:py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Explore Popular Circles</h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Dive into thousands of communities. Here are a few catching fire right now.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <CircleCard icon={<Camera />} name="Photography" members="12k" color="bg-pink-500" onClick={onGetStarted} />
                    <CircleCard icon={<Code />} name="React Developers" members="45k" color="bg-blue-500" onClick={onGetStarted} />
                    <CircleCard icon={<Tent />} name="Hiking & Outdoors" members="30k" color="bg-green-500" onClick={onGetStarted} />
                    <CircleCard icon={<Music />} name="Indie Music Prod" members="8k" color="bg-purple-500" onClick={onGetStarted} />
                    <CircleCard icon={<Coffee />} name="Specialty Coffee" members="15k" color="bg-amber-600" onClick={onGetStarted} />
                    <CircleCard icon={<Zap />} name="AI Enthusiasts" members="22k" color="bg-indigo-500" onClick={onGetStarted} />
                    <CircleCard icon={<Heart />} name="Wellness & Yoga" members="18k" color="bg-rose-500" onClick={onGetStarted} />
                    <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 dark:border-slate-700 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all group" onClick={onGetStarted}>
                        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <ArrowRight className="text-slate-500 dark:text-slate-300" />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white">View All</h3>
                    </div>
                </div>
            </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-12 md:py-16">
         <div className="max-w-7xl mx-auto px-4 md:px-6">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
                 <div className="col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                            <Hexagon fill="currentColor" size={18} />
                        </div>
                        <span className="font-bold text-lg text-slate-900 dark:text-white">YIC</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Making the internet feel smaller and more connected, one circle at a time.
                    </p>
                 </div>
                 
                 <div>
                     <h4 className="font-bold text-slate-900 dark:text-white mb-4">Company</h4>
                     <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                         <li><button onClick={() => onNavigate('ABOUT')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">About Us</button></li>
                         <li><button onClick={() => onNavigate('CAREERS')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Careers</button></li>
                         <li><button onClick={() => onNavigate('ADVERTISE')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Advertise with Us</button></li>
                     </ul>
                 </div>
                 
                 <div>
                     <h4 className="font-bold text-slate-900 dark:text-white mb-4">Legal</h4>
                     <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                         <li><button onClick={() => onNavigate('PRIVACY')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Privacy Policy</button></li>
                         <li><button onClick={() => onNavigate('TERMS')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Terms of Service</button></li>
                         <li><button onClick={() => onNavigate('COOKIE_POLICY')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Cookie Policy</button></li>
                     </ul>
                 </div>
                 
                 <div>
                     <h4 className="font-bold text-slate-900 dark:text-white mb-4">Support</h4>
                     <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                         <li><button onClick={() => onNavigate('HELP')} className="hover:text-indigo-600 dark:hover:text-white transition-colors">Help Center</button></li>
                         <li><a href="#" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Twitter / X</a></li>
                         <li><a href="#" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Instagram</a></li>
                     </ul>
                 </div>
             </div>
             
             <div className="pt-8 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-400">
                 © 2024 YourInternetCompanion. All rights reserved.
             </div>
         </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg hover:border-indigo-100 dark:hover:border-slate-700 transition-all">
    <div className="mb-4 bg-slate-50 dark:bg-slate-800 w-14 h-14 rounded-2xl flex items-center justify-center">
        {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const CircleCard = ({ icon, name, members, color, onClick }: { icon: React.ReactNode, name: string, members: string, color: string, onClick: () => void }) => (
    <div onClick={onClick} className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-6 flex flex-col items-center text-center cursor-pointer hover:-translate-y-1 transition-transform border border-slate-100 dark:border-slate-700">
        <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-500/20`}>
            {icon}
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1">{name}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{members} members</p>
        <button className="mt-4 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline">Join Now</button>
    </div>
);
