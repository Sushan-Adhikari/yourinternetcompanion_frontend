
import React, { useState, useEffect } from 'react';
import { Shield, Trash2, Ban, Activity, AlertTriangle, Settings, ToggleLeft, ToggleRight, Download, Check, Flag, Eye, CheckCircle } from 'lucide-react';
import { Button } from '../components/Button';
import { ToastType } from '../components/Toast';
import { Modal } from '../components/Modal';
import { User, Report } from '../types';
import { api } from '../services/api';
import { Skeleton } from '../components/Skeleton';

interface AdminProps {
  onShowToast?: (message: string, type: ToastType) => void;
}

export const Admin: React.FC<AdminProps> = ({ onShowToast }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'reports' | 'verifications'>('users');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  
  // Data State
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchData = async () => {
          try {
              const [usersData, reportsData] = await Promise.all([
                  api.users.getAll(),
                  api.reports.getAll()
              ]);
              setUsers(usersData);
              setReports(reportsData);
          } catch (e) {
              onShowToast?.("Failed to load admin data", "error");
          } finally {
              setLoading(false);
          }
      };
      fetchData();
  }, [onShowToast]);

  const handleExport = () => {
      setExporting(true);
      setTimeout(() => {
          setExporting(false);
          setExportSuccess(true);
          onShowToast?.("User data exported to CSV", "success");
          setTimeout(() => setExportSuccess(false), 3000);
      }, 1500);
  };

  const handleAction = async (action: string, userName: string) => {
      if (window.confirm(`Are you sure you want to ${action} ${userName}?`)) {
          try {
              await api.users.manageUser(userName, action);
              onShowToast?.(`${action} applied to ${userName}`, "success");
          } catch (e) {
              onShowToast?.(`Failed to ${action} user`, "error");
          }
      }
  };

  const handleResolveReport = async (id: string) => {
      await api.reports.resolve(id);
      setReports(reports.map(r => r.id === id ? { ...r, status: 'resolved' } : r));
      onShowToast?.(`Report ${id} marked as resolved`, "success");
  };

  const handleVerifyUser = async (userName: string, approve: boolean) => {
      try {
          await api.users.processVerification(userName, approve);
          if (approve) {
              onShowToast?.(`${userName} verification approved`, "success");
          } else {
              onShowToast?.(`${userName} verification rejected`, "info");
          }
      } catch (e) {
          onShowToast?.("Failed to process verification", "error");
      }
  };

  if (loading) {
      return (
          <div className="p-10 space-y-6 max-w-7xl mx-auto">
              <Skeleton width={300} height={40} />
              <div className="grid grid-cols-4 gap-4">
                  {[1,2,3,4].map(i => <Skeleton key={i} height={100} variant="rectangular" />)}
              </div>
              <Skeleton height={400} variant="rectangular" />
          </div>
      );
  }

  return (
    <div className="p-4 md:p-8 xl:p-10 space-y-8 animate-in fade-in max-w-7xl mx-auto w-full">
        
        {/* Document Viewer Modal */}
        <Modal isOpen={showDocModal} onClose={() => setShowDocModal(false)} title="Verification Documents" size="lg">
            <div className="space-y-6">
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-3">Front ID</h4>
                    <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                        <img src="https://picsum.photos/seed/idfront/600/400" className="w-full h-full object-cover" alt="ID Front" />
                    </div>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-3">Back ID</h4>
                    <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                        <img src="https://picsum.photos/seed/idback/600/400" className="w-full h-full object-cover" alt="ID Back" />
                    </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Button variant="danger" onClick={() => { setShowDocModal(false); handleVerifyUser('John Doe', false); }}>Reject</Button>
                    <Button onClick={() => { setShowDocModal(false); handleVerifyUser('John Doe', true); }}>Approve Verification</Button>
                </div>
            </div>
        </Modal>

        <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Shield className="text-indigo-600 dark:text-indigo-400" /> Admin Portal
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Manage users, content, and system health.</p>
            </div>
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${maintenanceMode ? 'bg-amber-100 text-amber-700' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
                    <Activity size={12} /> {maintenanceMode ? 'Maintenance Mode' : 'System Healthy'}
                </span>
            </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={users.length.toString()} />
            <StatCard label="Active Today" value={Math.floor(users.length * 0.6).toString()} />
            <StatCard label="Reports" value={reports.filter(r => r.status === 'pending').length.toString()} alert={reports.some(r => r.status === 'pending')} />
            <StatCard label="Verifications" value="1" />
        </div>

        {/* Platform Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Settings size={20} /> Platform Controls
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
                 <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 flex flex-col gap-3">
                     <div className="flex justify-between items-start">
                         <div>
                             <p className="font-bold text-slate-900 dark:text-white">Maintenance Mode</p>
                             <p className="text-xs text-slate-500">Disable app for all non-admin users.</p>
                         </div>
                         <button onClick={() => setMaintenanceMode(!maintenanceMode)} className={`text-2xl transition-colors ${maintenanceMode ? 'text-indigo-600' : 'text-slate-400'}`}>
                             {maintenanceMode ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                         </button>
                     </div>
                 </div>

                 <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 flex flex-col gap-3">
                     <div className="flex justify-between items-start">
                         <div>
                             <p className="font-bold text-slate-900 dark:text-white">Allow Registration</p>
                             <p className="text-xs text-slate-500">Toggle public sign-ups.</p>
                         </div>
                         <button onClick={() => setAllowRegistration(!allowRegistration)} className={`text-2xl transition-colors ${allowRegistration ? 'text-indigo-600' : 'text-slate-400'}`}>
                             {allowRegistration ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                         </button>
                     </div>
                 </div>

                 <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 flex flex-col gap-3">
                     <div className="flex justify-between items-start">
                         <div>
                             <p className="font-bold text-slate-900 dark:text-white">Beta Features</p>
                             <p className="text-xs text-slate-500">Enable experimental AI matching.</p>
                         </div>
                         <button className="text-2xl text-slate-400">
                             <ToggleLeft size={32} />
                         </button>
                     </div>
                 </div>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden w-full">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex gap-4 border-b border-transparent overflow-x-auto">
                     <button 
                        onClick={() => setActiveTab('users')}
                        className={`pb-2 font-bold text-sm whitespace-nowrap ${activeTab === 'users' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                     >
                         User Management
                     </button>
                     <button 
                        onClick={() => setActiveTab('verifications')}
                        className={`pb-2 font-bold text-sm whitespace-nowrap ${activeTab === 'verifications' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                     >
                         Verifications (Pending)
                     </button>
                     <button 
                        onClick={() => setActiveTab('reports')}
                        className={`pb-2 font-bold text-sm whitespace-nowrap ${activeTab === 'reports' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                     >
                         Moderation Queue
                     </button>
                </div>

                {activeTab === 'users' && (
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={handleExport}
                        isLoading={exporting}
                        className={exportSuccess ? 'text-green-600 border-green-200' : ''}
                    >
                        {exportSuccess ? <><Check size={16} className="mr-2"/> Exported</> : <><Download size={16} className="mr-2"/> Export CSV</>}
                    </Button>
                )}
            </div>

            <div className="overflow-x-auto w-full">
                {activeTab === 'users' && (
                    <table className="w-full text-left whitespace-nowrap min-w-[600px] lg:min-w-full">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Joined</th>
                                <th className="px-6 py-4">Level</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={user.avatar} className="w-8 h-8 rounded-full" alt="" />
                                            <div>
                                                <div className="font-medium text-slate-900 dark:text-white flex items-center gap-1">
                                                    {user.name}
                                                    {user.isVerified && <CheckCircle size={12} className="text-blue-500" />}
                                                </div>
                                                <div className="text-xs text-slate-500">{user.location}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                            {user.isOnline ? 'Active' : 'Offline'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{user.joinedDate}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">Lvl {user.level}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button onClick={() => handleAction('warn', user.name)} className="p-1 text-slate-400 hover:text-amber-500 transition-colors" title="Warn"><AlertTriangle size={16}/></button>
                                            <button onClick={() => handleAction('ban', user.name)} className="p-1 text-slate-400 hover:text-red-500 transition-colors" title="Ban"><Ban size={16}/></button>
                                            <button onClick={() => handleAction('delete', user.name)} className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors" title="Delete"><Trash2 size={16}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                
                {activeTab === 'verifications' && (
                     <table className="w-full text-left whitespace-nowrap min-w-[600px] lg:min-w-full">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Documents</th>
                                <th className="px-6 py-4">Request Date</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                             {/* Mock Pending User - In real app, fetch from api.verifications.getPending() */}
                             <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                                        <div>
                                            <div className="font-medium text-slate-900 dark:text-white">John Doe (Pending)</div>
                                            <div className="text-xs text-slate-500">john.doe@example.com</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-indigo-600 underline cursor-pointer" onClick={() => setShowDocModal(true)}>View ID Documents</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">Oct 24, 2023</td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                        <Button size="sm" onClick={() => handleVerifyUser('John Doe', true)} className="bg-green-600 hover:bg-green-700 h-8 px-3">Approve</Button>
                                        <Button size="sm" variant="danger" onClick={() => handleVerifyUser('John Doe', false)} className="h-8 px-3">Reject</Button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                     </table>
                )}

                {activeTab === 'reports' && (
                    <table className="w-full text-left whitespace-nowrap min-w-[600px] lg:min-w-full">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Reported By</th>
                                <th className="px-6 py-4">Reason</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reports.map(report => (
                                <tr key={report.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white capitalize">
                                            {report.type === 'post' ? <Flag size={14} className="text-red-500" /> : <Shield size={14} className="text-amber-500" />}
                                            {report.type}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                        {report.reporter}
                                        <div className="text-[10px] text-slate-400">{report.timestamp}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 max-w-[200px] truncate">{report.reason}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                            report.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                                            report.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {report.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button className="p-1 text-slate-400 hover:text-indigo-500 transition-colors" title="View Content"><Eye size={16}/></button>
                                            <button onClick={() => handleResolveReport(report.id)} className="p-1 text-slate-400 hover:text-green-500 transition-colors" title="Resolve"><Check size={16}/></button>
                                            <button className="p-1 text-slate-400 hover:text-red-500 transition-colors" title="Delete Content"><Trash2 size={16}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    </div>
  );
};

const StatCard = ({ label, value, alert }: { label: string, value: string, alert?: boolean }) => (
    <div className={`p-4 rounded-2xl border ${alert ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
        <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${alert ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>{label}</p>
        <p className={`text-2xl font-bold ${alert ? 'text-red-700 dark:text-red-300' : 'text-slate-900 dark:text-white'}`}>{value}</p>
    </div>
);
