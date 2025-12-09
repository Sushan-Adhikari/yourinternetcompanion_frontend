
import React, { useState, useEffect } from 'react';
import { Button } from '../components/Button';
import { User, Lock, Bell, LogOut, ChevronRight, Globe, ShieldCheck, CheckCircle, UserX, Key, AlertTriangle, Zap, Volume2 } from 'lucide-react';
import { Input } from '../components/Input';
import { User as UserType, Language } from '../types';
import { Modal } from '../components/Modal';
import { FileUploader } from '../components/FileUploader';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { Avatar } from '../components/Avatar';
import { api } from '../services/api';

interface SettingsProps {
    user: UserType;
    onUpdateUser?: (updates: Partial<UserType>) => void;
}

export const Settings: React.FC<SettingsProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'account' | 'privacy' | 'security' | 'notifications' | 'preferences'>('account');
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showBlocklistModal, setShowBlocklistModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [verificationPending, setVerificationPending] = useState(user.verificationStatus === 'pending');
  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);

  // Verification Files
  const [idFront, setIdFront] = useState<string | null>(null);
  const [idBack, setIdBack] = useState<string | null>(null);

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (onUpdateUser) {
          onUpdateUser({ language: e.target.value as Language });
      }
  };

  const handleSettingToggle = (setting: 'dataSaver' | 'soundEffects') => {
      if(onUpdateUser) {
          onUpdateUser({ 
              settings: { 
                  ...user.settings, 
                  [setting]: !user.settings?.[setting] 
              } 
          });
      }
  };

  const handleVerifyRequest = async () => {
    if (!idFront || !idBack) {
        alert("Please upload both front and back of your ID.");
        return;
    }
    try {
        await api.users.requestVerification({ idFront, idBack });
        if (onUpdateUser) {
            onUpdateUser({ verificationStatus: 'pending' });
        }
        setVerificationPending(true);
        setShowVerifyModal(false);
    } catch (e) {
        alert("Failed to submit verification request");
    }
  };

  const loadBlockedUsers = async () => {
      const users = await api.users.getBlocked();
      setBlockedUsers(users);
      setShowBlocklistModal(true);
  };

  const handleUnblock = async (id: string) => {
      await api.users.unblock(id);
      setBlockedUsers(prev => prev.filter(u => u.id !== id));
  };

  const handleChangePassword = async () => {
      if (newPassword !== confirmPassword) {
          alert("New passwords do not match");
          return;
      }
      setIsChangingPassword(true);
      try {
          await api.auth.changePassword(currentPassword, newPassword);
          setShowPasswordModal(false);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          alert("Password updated successfully");
      } catch (e) {
          alert("Failed to update password");
      } finally {
          setIsChangingPassword(false);
      }
  };

  const handleDeleteAccount = async () => {
      if (deleteConfirmation === 'DELETE') {
          try {
              await api.auth.deleteAccount();
              window.location.reload();
          } catch (e) {
              alert("Failed to delete account");
          }
      }
  };

  return (
    <div className="p-4 md:p-8 xl:p-10 max-w-5xl mx-auto w-full animate-in fade-in">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">Settings</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Manage your account preferences and privacy.</p>

      {/* Change Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
          <div className="space-y-4">
              <Input 
                type="password" 
                label="Current Password" 
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input 
                type="password" 
                label="New Password" 
                placeholder="Enter new password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input 
                type="password" 
                label="Confirm New Password" 
                placeholder="Re-enter new password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={confirmPassword && newPassword !== confirmPassword ? "Passwords do not match" : undefined}
              />
              <div className="flex justify-end gap-3 pt-4">
                  <Button variant="ghost" onClick={() => setShowPasswordModal(false)}>Cancel</Button>
                  <Button onClick={handleChangePassword} disabled={!currentPassword || !newPassword || !confirmPassword || isChangingPassword} isLoading={isChangingPassword}>Update Password</Button>
              </div>
          </div>
      </Modal>

      {/* Delete Account Modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Account">
          <div className="space-y-4">
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl flex items-start gap-3 text-red-700 dark:text-red-400">
                  <AlertTriangle className="shrink-0 mt-0.5" size={20} />
                  <p className="text-sm font-medium">This action is irreversible. All your data, posts, and connections will be permanently removed.</p>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Type <strong>DELETE</strong> to confirm
                  </label>
                  <Input 
                    placeholder="DELETE" 
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                  />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                  <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
                  <Button variant="danger" onClick={handleDeleteAccount} disabled={deleteConfirmation !== 'DELETE'}>Permanently Delete</Button>
              </div>
          </div>
      </Modal>

      {/* Verification Modal */}
      <Modal isOpen={showVerifyModal} onClose={() => setShowVerifyModal(false)} title="Identity Verification" size="lg">
         <div className="space-y-6">
             <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-sm text-blue-700 dark:text-blue-300">
                <p className="font-bold mb-1">Why verify?</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>Get the Blue Checkmark badge</li>
                    <li>Unlock ability to Host Events</li>
                    <li>Increase trust with other community members</li>
                </ul>
             </div>

             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">1. Upload Government ID (Front)</label>
                <FileUploader onFileSelect={setIdFront} />
             </div>

             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">2. Upload Government ID (Back)</label>
                <FileUploader onFileSelect={setIdBack} />
             </div>

             <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="ghost" onClick={() => setShowVerifyModal(false)}>Cancel</Button>
                <Button onClick={handleVerifyRequest} disabled={!idFront || !idBack}>Submit for Review</Button>
             </div>
         </div>
      </Modal>

      {/* Blocklist Modal */}
      <Modal isOpen={showBlocklistModal} onClose={() => setShowBlocklistModal(false)} title="Blocked Users">
          <div className="space-y-4">
              <p className="text-sm text-slate-500 mb-4">You have blocked the following users. They cannot see your profile or message you.</p>
              
              {blockedUsers.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">No blocked users.</p>
              ) : (
                  blockedUsers.map(u => (
                      <div key={u.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                          <div className="flex items-center gap-3">
                              <Avatar src={u.avatar} alt="User" size="sm" />
                              <span className="font-bold text-slate-900 dark:text-white text-sm">{u.name}</span>
                          </div>
                          <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => handleUnblock(u.id)}>Unblock</Button>
                      </div>
                  ))
              )}
              
              <div className="flex justify-end pt-4">
                  <Button onClick={() => setShowBlocklistModal(false)}>Done</Button>
              </div>
          </div>
      </Modal>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 shrink-0 space-y-2">
            <SettingsTab active={activeTab === 'account'} onClick={() => setActiveTab('account')} icon={<User size={18} />} label="Account" />
            <SettingsTab active={activeTab === 'privacy'} onClick={() => setActiveTab('privacy')} icon={<Lock size={18} />} label="Privacy" />
            <SettingsTab active={activeTab === 'security'} onClick={() => setActiveTab('security')} icon={<ShieldCheck size={18} />} label="Security & Verification" />
            <SettingsTab active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} icon={<Bell size={18} />} label="Notifications" />
            <SettingsTab active={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')} icon={<Zap size={18} />} label="App Preferences" />
            
            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                 <button className="w-full text-left px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium flex items-center gap-3 transition-colors">
                    <LogOut size={18} /> Log Out
                 </button>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
            {activeTab === 'account' && (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Account Information</h2>
                    <div className="grid gap-4 max-w-md">
                        <Input label="Email Address" defaultValue={user.email} />
                        <Input label="Username" defaultValue={user.name.toLowerCase().replace(/\s/g, '')} />
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Language</label>
                            <div className="relative">
                                <div className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
                                    <Globe size={18} />
                                </div>
                                <select 
                                    value={user.language || 'en-US'} 
                                    onChange={handleLanguageChange}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 pl-10 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none appearance-none"
                                >
                                    <option value="en-US">English (US)</option>
                                    <option value="en-GB">English (UK)</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                    <option value="hi">Hindi</option>
                                </select>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Changes are saved automatically.</p>
                        </div>

                        <div className="pt-4">
                            <Button>Update Profile</Button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'security' && (
                <div className="space-y-8">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Identity Verification</h2>
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    Status: 
                                    {user.isVerified ? <span className="text-green-600 flex items-center gap-1"><VerifiedBadge/> Verified</span> : 
                                     verificationPending ? <span className="text-amber-600">Pending Review</span> :
                                     <span className="text-slate-500">Unverified</span>}
                                </h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    {user.isVerified 
                                        ? "Your identity has been confirmed. You can host events." 
                                        : "Verify your identity to get the blue badge and host events."}
                                </p>
                            </div>
                            {!user.isVerified && !verificationPending && (
                                <Button onClick={() => setShowVerifyModal(true)}>Verify Now</Button>
                            )}
                            {verificationPending && (
                                <Button variant="outline" disabled>In Review</Button>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Login Security</h2>
                        <div className="space-y-4">
                            <ToggleOption label="Two-Factor Authentication (2FA)" description="Require a code when logging in from a new device." checked={false} />
                            <ToggleOption label="Login Alerts" description="Get notified of unrecognized login attempts." checked={true} />
                        </div>
                        <div className="mt-4">
                            <Button variant="outline" size="sm" onClick={() => setShowPasswordModal(true)} icon={<Key size={16}/>}>Change Password</Button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'privacy' && (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Privacy</h2>
                    <div className="space-y-4">
                         <ToggleOption label="Profile Visibility" description="Allow everyone to see your profile details" checked />
                         <ToggleOption label="Activity Status" description="Show when you are active" checked />
                         <ToggleOption label="Search Engine Indexing" description="Allow search engines to find your profile" checked={false} />
                    </div>
                    <div className="pt-4">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-2">Blocked Users</h3>
                        <p className="text-sm text-slate-500 mb-3">Manage users you have blocked.</p>
                        <Button variant="outline" size="sm" onClick={loadBlockedUsers} icon={<UserX size={16}/>}>Manage Blocklist</Button>
                    </div>
                    <div className="pt-8 mt-8 border-t border-red-100 dark:border-red-900/30">
                        <h3 className="font-bold text-red-600 mb-2">Danger Zone</h3>
                        <p className="text-sm text-slate-500 mb-4">Permanently delete your account and all data.</p>
                        <Button variant="danger" size="sm" onClick={() => setShowDeleteModal(true)}>Delete Account</Button>
                    </div>
                </div>
            )}

            {activeTab === 'notifications' && (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Notification Preferences</h2>
                    <div className="space-y-4">
                         <ToggleOption label="New Matches" description="Get notified when you match with someone" checked />
                         <ToggleOption label="Messages" description="Receive alerts for new messages" checked />
                         <ToggleOption label="Event Reminders" description="Get reminders for upcoming events" checked />
                         <ToggleOption label="Marketing Emails" description="Receive updates about new features" checked={false} />
                    </div>
                </div>
            )}

            {activeTab === 'preferences' && (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">App Preferences</h2>
                    <div className="space-y-4">
                         <div onClick={() => handleSettingToggle('soundEffects')} className="cursor-pointer">
                             <ToggleOption 
                                label="Sound Effects" 
                                description="Play sounds when liking posts or sending messages." 
                                checked={user.settings?.soundEffects !== false} 
                             />
                         </div>
                         <div onClick={() => handleSettingToggle('dataSaver')} className="cursor-pointer">
                             <ToggleOption 
                                label="Data Saver" 
                                description="Reduce image quality and stop auto-play videos." 
                                checked={!!user.settings?.dataSaver} 
                             />
                         </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const SettingsTab = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button 
        onClick={onClick}
        className={`w-full text-left px-4 py-3 rounded-xl font-medium flex items-center justify-between transition-colors ${active ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
    >
        <div className="flex items-center gap-3">
            {icon}
            {label}
        </div>
        {active && <ChevronRight size={16} />}
    </button>
);

const ToggleOption = ({ label, description, checked }: { label: string, description: string, checked?: boolean }) => (
    <div className="flex items-center justify-between py-2">
        <div>
            <p className="font-medium text-slate-900 dark:text-white">{label}</p>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${checked ? 'left-7' : 'left-1'}`}></div>
        </div>
    </div>
);
