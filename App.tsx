
import React, { useState, useEffect } from 'react';
import { ViewState, Theme, User } from './types';
import { Landing } from './views/Landing';
import { Auth } from './views/Auth';
import { Dashboard } from './views/Dashboard';
import { Discover } from './views/Discover';
import { Messages } from './views/Messages';
import { Events } from './views/Events';
import { Profile } from './views/Profile';
import { Admin } from './views/Admin';
import { Notifications } from './views/Notifications';
import { Settings } from './views/Settings';
import { InfoPage } from './views/InfoPage';
import { CircleHub } from './views/CircleHub';
import { Advertise } from './views/Advertise';
import { HelpCenter } from './views/HelpCenter';
import { Onboarding } from './views/Onboarding';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { MobileHeader } from './components/MobileHeader';
import { Toast, ToastType } from './components/Toast';
import { SearchPalette } from './components/SearchPalette';
import { Modal } from './components/Modal';
import { Button } from './components/Button';
import { CookieBanner } from './components/CookieBanner';
import { Confetti } from './components/Confetti';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PageTransition } from './components/PageTransition';
import { X, Download, AlertTriangle, Hexagon } from 'lucide-react';
import { storageService } from './services/storage';
import { api } from './services/api';
// Service worker disabled to prevent reload loops in dev environment
// import * as serviceWorker from './serviceWorker';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('LANDING');
  const [selectedCircle, setSelectedCircle] = useState<string>('General');
  const [searchOpen, setSearchOpen] = useState(false);
  const [targetMessageUser, setTargetMessageUser] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Report Modal State
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<string>('');
  
  // Load user from persistent storage, but verify with API
  const [user, setUser] = useState<User>(() => storageService.getUser());

  const [theme, setTheme] = useState<Theme>(() => storageService.getTheme());

  const [showInstallBanner, setShowInstallBanner] = useState(true);

  // Global Toast State
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: '',
    type: 'info',
    isVisible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, isVisible: true });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Session Validation
  useEffect(() => {
    const initSession = async () => {
      try {
        // Backend Handshake: Verify if the stored token/session is still valid
        const validUser = await api.auth.me();
        setUser(validUser);
        storageService.saveUser(validUser); // Sync latest data
        
        // If we are on landing but authenticated, go to dashboard
        if (view === 'LANDING') {
            setView('DASHBOARD');
        }
      } catch (e) {
        console.warn("Session invalid or expired");
        api.auth.logout();
        // Don't clear user here immediately to avoid UI flash, let the view routing handle it
      } finally {
        setIsLoading(false);
      }
    };

    initSession();
  }, []);

  const handleUpdateUser = async (updates: Partial<User>) => {
      try {
          const updatedUser = await api.users.updateProfile(user.id, updates);
          setUser(updatedUser);
      } catch (e) {
          showToast("Failed to update profile", "error");
      }
  };

  const handleToggleBookmark = async (postId: string) => {
    const currentSaved = user.savedPostIds || [];
    const isSaved = currentSaved.includes(postId);
    const newSaved = isSaved 
        ? currentSaved.filter(id => id !== postId)
        : [...currentSaved, postId];
    
    await handleUpdateUser({ savedPostIds: newSaved });
    showToast(isSaved ? "Post removed from bookmarks" : "Post saved to bookmarks", "success");
  };

  // Gamification: Add XP
  const awardXP = (amount: number, reason: string) => {
    const newPoints = user.points + amount;
    handleUpdateUser({ points: newPoints });
    showToast(`+${amount} XP: ${reason}`, 'success');
    
    // Check for level up simulation
    if (Math.floor(newPoints / 1000) > Math.floor(user.points / 1000)) {
        setShowConfetti(true);
        setTimeout(() => showToast("🎉 Level Up! You reached a new tier!", "success"), 500);
    }
  };

  const handleNavigateToCircle = (circleName: string) => {
      setSelectedCircle(circleName);
      setView('CIRCLE');
  };

  const handleMessageUser = (userId: string) => {
    setTargetMessageUser(userId);
    setView('MESSAGES');
  };

  const handleReport = (targetId: string) => {
    setReportTarget(targetId);
    setReportModalOpen(true);
  };

  const submitReport = () => {
    setReportModalOpen(false);
    showToast("Report submitted. Our team will review it shortly.", "success");
  };

  const handleSearchNavigate = (type: 'USER' | 'CIRCLE' | 'EVENT', id: string) => {
    if (type === 'USER') {
      handleMessageUser(id);
    } else if (type === 'CIRCLE') {
      handleNavigateToCircle(id);
    } else if (type === 'EVENT') {
      setView('EVENTS');
    }
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    storageService.saveTheme(theme);
  }, [theme]);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Removed serviceWorker.register() to prevent reload loops in dev environments
  // useEffect(() => {
  //   serviceWorker.register();
  // }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleAuthenticated = (isNewUser?: boolean) => {
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        setUser(storageService.getUser()); // Reload fresh user from storage
        setView(isNewUser ? 'ONBOARDING' : 'DASHBOARD');
    }, 500);
  };

  const handleLogout = () => {
    setView('LANDING');
    api.auth.logout();
    // Re-initialize with defaults
    setUser(storageService.getUser());
  };

  const handleOnboardingComplete = (updatedUser: Partial<User>) => {
      handleUpdateUser(updatedUser);
      setView('DASHBOARD');
      showToast("Profile setup complete! Welcome!", "success");
      setShowConfetti(true);
  };

  if (isLoading) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-indigo-600 transition-colors duration-300">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mb-4 animate-bounce shadow-xl">
                  <Hexagon fill="currentColor" size={32} />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white animate-pulse">YourInternetCompanion</h1>
              <p className="text-sm text-slate-500 mt-2">Connecting to server...</p>
          </div>
      );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-[100dvh] bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300 overflow-x-hidden">
        {/* Global Utilities */}
        <Toast 
          message={toast.message} 
          type={toast.type} 
          isVisible={toast.isVisible} 
          onClose={hideToast} 
        />
        <OfflineIndicator />
        <CookieBanner />
        <Confetti isActive={showConfetti} onComplete={() => setShowConfetti(false)} />

        <SearchPalette 
          isOpen={searchOpen} 
          onClose={() => setSearchOpen(false)} 
          onNavigate={handleSearchNavigate}
        />

        <Modal isOpen={reportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Content">
          <div className="space-y-4">
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl flex items-start gap-3 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm">Reports are anonymous and handled by our moderation team. False reporting may lead to account restrictions.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Reason</label>
              <select className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 outline-none">
                <option>Spam or misleading</option>
                <option>Harassment or bullying</option>
                <option>Hate speech</option>
                <option>Inappropriate content</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Details (Optional)</label>
              <textarea className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 outline-none h-24 resize-none" placeholder="Provide more context..." />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setReportModalOpen(false)}>Cancel</Button>
              <Button variant="danger" onClick={submitReport}>Submit Report</Button>
            </div>
          </div>
        </Modal>

        {view === 'LANDING' ? (
           <PageTransition><Landing onGetStarted={() => setView('AUTH')} onLogin={() => setView('AUTH')} onNavigate={setView} /></PageTransition>
        ) : view === 'AUTH' ? (
           <PageTransition><Auth onAuthenticated={handleAuthenticated} /></PageTransition>
        ) : view === 'ONBOARDING' ? (
           <PageTransition><Onboarding user={user} onComplete={handleOnboardingComplete} /></PageTransition>
        ) : (view === 'ABOUT' || view === 'CAREERS' || view === 'PRIVACY' || view === 'TERMS' || view === 'COOKIE_POLICY') ? (
            <PageTransition><InfoPage type={view} onBack={() => setView(user.id !== 'me' ? 'DASHBOARD' : 'LANDING')} /></PageTransition>
        ) : view === 'ADVERTISE' ? (
            <PageTransition><Advertise onBack={() => setView('LANDING')} /></PageTransition>
        ) : view === 'HELP' ? (
            <PageTransition><HelpCenter onBack={() => setView(user.id !== 'me' ? 'DASHBOARD' : 'LANDING')} /></PageTransition>
        ) : (
          <>
            {showInstallBanner && (
              <div className="lg:hidden fixed top-0 left-0 right-0 bg-indigo-600 text-white z-50 px-4 py-2 flex justify-between items-center text-sm font-medium shadow-md animate-in slide-in-from-top">
                  <div className="flex items-center gap-2">
                      <Download size={16} />
                      <span>App Coming Soon!</span>
                  </div>
                  <button onClick={() => setShowInstallBanner(false)} className="p-1 hover:bg-indigo-700 rounded">
                      <X size={16} />
                  </button>
              </div>
            )}

            <Sidebar 
              currentView={view} 
              setView={setView} 
              user={user} 
              onLogout={handleLogout}
              theme={theme}
              toggleTheme={toggleTheme}
              onSearch={() => setSearchOpen(true)}
            />
            
            <div className={`flex-1 flex flex-col min-h-[100dvh] w-full lg:ml-20 xl:ml-72 relative transition-all duration-300 ease-in-out ${showInstallBanner ? 'mt-10 lg:mt-0' : ''}`}>
              
              <MobileHeader 
                  theme={theme} 
                  toggleTheme={toggleTheme} 
                  setView={setView} 
                  isAdmin={user.isAdmin} 
                  onSearch={() => setSearchOpen(true)}
              />

              <main className="flex-1 pb-24 lg:pb-0 relative w-full max-w-[100vw]">
                <PageTransition>
                    {view === 'DASHBOARD' && (
                    <Dashboard 
                        user={user} 
                        onShowToast={showToast} 
                        onUpdateUser={handleUpdateUser} 
                        onNavigateToCircle={handleNavigateToCircle} 
                        onAwardXP={awardXP}
                        onReport={handleReport}
                        onMessageUser={handleMessageUser}
                        onToggleBookmark={handleToggleBookmark}
                    />
                    )}
                    {view === 'DISCOVER' && <Discover />}
                    {view === 'MESSAGES' && <Messages initialUserId={targetMessageUser} />}
                    {view === 'EVENTS' && <Events />}
                    {view === 'PROFILE' && (
                    <Profile 
                        user={user} 
                        toggleTheme={toggleTheme} 
                        theme={theme} 
                        setView={setView} 
                        onShowToast={showToast} 
                        onUpdateUser={handleUpdateUser} 
                    />
                    )}
                    {view === 'ADMIN' && <Admin onShowToast={showToast} />}
                    {view === 'NOTIFICATIONS' && <Notifications />}
                    {view === 'SETTINGS' && <Settings user={user} onUpdateUser={handleUpdateUser} />}
                    {view === 'CIRCLE' && (
                    <CircleHub 
                        circleName={selectedCircle} 
                        onBack={() => setView('DASHBOARD')} 
                        currentUser={user} 
                        onShowToast={showToast}
                    />
                    )}
                </PageTransition>
              </main>
            </div>

            <BottomNav currentView={view} setView={setView} isAdmin={user.isAdmin} />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
