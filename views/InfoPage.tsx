
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Globe, Lock, Briefcase, MapPin, CheckCircle, FileText, Cookie, Shield, Check } from 'lucide-react';
import { Button } from '../components/Button';
import { ViewState, Job } from '../types';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { FileUploader } from '../components/FileUploader';
import { Toast, ToastType } from '../components/Toast';
import { Skeleton } from '../components/Skeleton';

interface InfoPageProps {
  type: 'ABOUT' | 'CAREERS' | 'PRIVACY' | 'TERMS' | 'COOKIE_POLICY';
  onBack: () => void;
}

export const InfoPage: React.FC<InfoPageProps> = ({ type, onBack }) => {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: '',
    type: 'success',
    isVisible: false
  });
  
  // Jobs Data
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);

  // Application Form State
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [resume, setResume] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
      if (type === 'CAREERS') {
          const fetchJobs = async () => {
              setLoading(true);
              try {
                  const data = await api.jobs.getAll();
                  setJobs(data);
              } catch (e) {
                  console.error("Failed to load jobs");
              } finally {
                  setLoading(false);
              }
          };
          fetchJobs();
      }
  }, [type]);

  const handleApplyClick = (job: Job) => {
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  const handleCloseModal = () => {
    setShowApplyModal(false);
    setSelectedJob(null);
    // Reset Form
    setApplicantName('');
    setApplicantEmail('');
    setResume(null);
    setCoverLetter('');
  };

  const handleSubmitApplication = () => {
    if (!applicantName || !applicantEmail || !resume) return;
    
    setIsSubmitting(true);
    setTimeout(() => {
        setIsSubmitting(false);
        handleCloseModal();
        setToast({ message: `Application submitted for ${selectedJob?.title}`, type: 'success', isVisible: true });
    }, 1500);
  };

  const renderContent = () => {
    switch (type) {
      case 'ABOUT':
        return (
          <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Connecting Worlds, One Interest at a Time</h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                    YourInternetCompanion was born from a simple idea: the internet is vast, but finding your true tribe shouldn't be hard. We use advanced AI to connect you with people who share your specific passions, not just your location.
                </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mb-4">
                        <Users size={24} />
                    </div>
                    <h3 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">Community First</h3>
                    <p className="text-slate-600 dark:text-slate-400">We believe in quality over quantity. Small, engaged circles beat large, noisy feeds.</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-xl flex items-center justify-center mb-4">
                        <Globe size={24} />
                    </div>
                    <h3 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">Global Reach</h3>
                    <p className="text-slate-600 dark:text-slate-400">Whether you're in Tokyo or Topeka, find people who love what you love.</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-4">
                        <Lock size={24} />
                    </div>
                    <h3 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">Privacy Focused</h3>
                    <p className="text-slate-600 dark:text-slate-400">Your data serves you, not advertisers. We are committed to transparency.</p>
                </div>
            </div>
          </div>
        );
      case 'CAREERS':
        return (
            <div className="space-y-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Join Our Mission</h2>
                    <p className="text-slate-600 dark:text-slate-400">Help us build the future of social connection.</p>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1,2,3].map(i => <Skeleton key={i} height={100} variant="rectangular" />)}
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {jobs.map(job => (
                            <div key={job.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-indigo-300 transition-colors cursor-pointer group">
                                <div>
                                    <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                    <div className="flex gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1">
                                        <span className="flex items-center gap-1"><MapPin size={14}/> {job.location}</span>
                                        <span className="flex items-center gap-1"><Briefcase size={14}/> {job.type}</span>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" onClick={() => handleApplyClick(job)}>Apply Now</Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
      case 'PRIVACY':
        return (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-6">
                    <Shield className="text-indigo-600" size={32} />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Privacy Policy</h2>
                </div>
                <p className="mb-6 text-sm text-slate-500">Effective Date: October 24, 2023</p>
                
                <div className="space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">1. Information We Collect</h3>
                        <p className="mb-2">We collect information you provide directly to us, such as when you create an account, update your profile, participate in circles, or communicate with other users.</p>
                        <ul className="list-disc pl-5 space-y-1 text-sm">
                            <li>Account Information: Name, email, password, and profile details.</li>
                            <li>Content: Posts, comments, messages, and uploaded media.</li>
                            <li>Usage Data: Interactions with the app, time spent, and features used.</li>
                        </ul>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">2. How We Use Information</h3>
                        <p>We use the information we collect to provide, maintain, and improve our services, specifically to match you with other users based on interests (AI Matching) and suggest relevant events.</p>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">3. Data Security</h3>
                        <p>We implement appropriate technical and organizational measures to protect the security of your personal data. However, no internet transmission is completely secure.</p>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">4. Your Rights</h3>
                        <p>You have the right to access, correct, or delete your personal data. You can manage these settings directly in the "Settings" tab of the application.</p>
                    </section>
                </div>
            </div>
        );
      case 'TERMS':
        return (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                 <div className="flex items-center gap-3 mb-6">
                    <FileText className="text-indigo-600" size={32} />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Terms of Service</h2>
                </div>
                <p className="mb-6 text-sm text-slate-500">Effective Date: October 24, 2023</p>

                <div className="space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">1. Acceptance of Terms</h3>
                        <p>By accessing or using YourInternetCompanion, you agree to be bound by these Terms. If you do not agree to these Terms, you may not use the Service.</p>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">2. User Conduct</h3>
                        <p className="mb-2">You agree not to engage in any of the following prohibited activities:</p>
                        <ul className="list-disc pl-5 space-y-1 text-sm">
                            <li>Harassing, threatening, or intimidating other users.</li>
                            <li>Posting content that is hateful, violent, or sexually explicit.</li>
                            <li>Using the service for illegal activities or spam.</li>
                        </ul>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">3. Termination</h3>
                        <p>We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">4. Limitation of Liability</h3>
                        <p>In no event shall YourInternetCompanion be liable for any indirect, incidental, special, consequential or punitive damages arising out of your use of the service.</p>
                    </section>
                </div>
            </div>
        );
      case 'COOKIE_POLICY':
        return (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                 <div className="flex items-center gap-3 mb-6">
                    <Cookie className="text-indigo-600" size={32} />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Cookie Policy</h2>
                </div>
                <p className="mb-6 text-sm text-slate-500">Effective Date: October 24, 2023</p>

                <div className="space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">1. What Are Cookies?</h3>
                        <p>Cookies are small text files that are stored on your computer or mobile device when you visit a website. They allow the website to remember your actions and preferences over a period of time.</p>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">2. How We Use Cookies</h3>
                        <p className="mb-2">We use cookies for the following purposes:</p>
                        <ul className="list-disc pl-5 space-y-1 text-sm">
                            <li><strong>Essential Cookies:</strong> Necessary for the website to function (e.g., authentication).</li>
                            <li><strong>Preference Cookies:</strong> Remember your settings, such as language and theme (Dark/Light mode).</li>
                            <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with the website.</li>
                        </ul>
                    </section>
                    <section>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">3. Managing Cookies</h3>
                        <p>You can control and/or delete cookies as you wish. You can delete all cookies that are already on your computer and you can set most browsers to prevent them from being placed.</p>
                    </section>
                </div>
            </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 animate-in fade-in transition-colors duration-300">
      <Toast 
        message={toast.message} 
        type={toast.type} 
        isVisible={toast.isVisible} 
        onClose={() => setToast(prev => ({...prev, isVisible: false}))} 
      />

      <Modal 
        isOpen={showApplyModal} 
        onClose={handleCloseModal} 
        title={`Apply for ${selectedJob?.title}`}
        size="lg"
      >
          <div className="space-y-5">
              <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl mb-4">
                  <h4 className="font-bold text-indigo-900 dark:text-indigo-200">{selectedJob?.title}</h4>
                  <p className="text-sm text-indigo-700 dark:text-indigo-300">{selectedJob?.location} • {selectedJob?.type}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                  <Input 
                    label="Full Name" 
                    placeholder="e.g. Jane Doe" 
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                  />
                  <Input 
                    label="Email Address" 
                    type="email" 
                    placeholder="e.g. jane@example.com" 
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Resume / CV</label>
                  <FileUploader onFileSelect={setResume} />
                  {resume && <p className="text-xs text-green-600 mt-2 flex items-center gap-1"><Check size={12}/> File attached successfully</p>}
              </div>

              <div>
                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cover Letter (Optional)</label>
                   <textarea 
                      className="w-full h-32 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none resize-none"
                      placeholder="Tell us why you'd be a great fit..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                   />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="ghost" onClick={handleCloseModal}>Cancel</Button>
                  <Button onClick={handleSubmitApplication} isLoading={isSubmitting} disabled={!applicantName || !applicantEmail || !resume}>
                      Submit Application
                  </Button>
              </div>
          </div>
      </Modal>

      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white mb-8 transition-colors">
            <ArrowLeft size={20} /> Back to App
        </button>
        
        {renderContent()}
      </div>
    </div>
  );
};
