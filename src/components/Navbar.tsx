import React, { useEffect } from 'react';
import { 
  Zap, 
  Settings as SettingsIcon, 
  Layers, 
  BarChart3,
  ShieldCheck,
  Lock,
  Database,
  Upload,
  UserCheck,
  ClipboardList,
  History,
  Warehouse,
  Package,
  KeyRound,
  Cable,
  ClipboardCheck,
  FolderOpen
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NavbarProps {
  onOpenSettings: () => void;
  onOpenEntryCode?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings, onOpenEntryCode }) => {
  const { 
    activeView, 
    setActiveView, 
    cables, 
    workAssignments,
    openAssignWorkModal,
    currentUser,
    isStaff,
    setIsLoginModalOpen,
    setProfileModalTab,
    setIsImportModalOpen,
    logout
  } = useApp();

  const pendingTasksCount = workAssignments.filter(a => a.status !== 'Completed').length;

  useEffect(() => {
    const tabTitleMap: Record<typeof activeView, string> = {
      schedule: 'Schedule',
      assignments: 'Work Tasks',
      analytics: 'Visual Analytics',
      stock: 'Cable Stock',
      'termination-spec': 'Cable Termination Spec',
      handover: 'Handover & Punch List',
      documents: 'Report, Manual and Design'
    };
    document.title = `${tabTitleMap[activeView] || 'Dashboard'} | 30MW POWER PLANT`;
  }, [activeView]);

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-slate-700/40 px-4 lg:px-6 py-3 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-[1920px] mx-auto w-full">
        
        {/* Brand & Supabase DB Indicator */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/25 ring-1 ring-amber-300/50 shrink-0">
            <Zap className="w-5 h-5 fill-slate-950 stroke-slate-950" />
          </div>

          <div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                30MW <span className="text-amber-400 font-black">POWER PLANT</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 border border-amber-500/30 text-amber-300 rounded-full shrink-0">
                Rev. 3
              </span>
            </div>
            
            {/* Real-Time Cloud DB status indicator - Database name visible ONLY for Admin profile */}
            <div className="flex items-center gap-2 mt-0.5">
              <div className="relative inline-flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                  {currentUser?.role === 'admin' ? (
                    <>
                      <Database className="w-3 h-3 text-emerald-400" />
                      <span>Supabase Cloud DB • Real-Time Connected</span>
                    </>
                  ) : (
                    <span>Cloud Synchronized • Real-Time Connected</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-950/75 border border-slate-700/50 rounded-2xl p-1 text-xs max-w-full min-w-0 shadow-inner">
          <button
            onClick={() => setActiveView('schedule')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'schedule'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Schedule ({cables.length})</span>
          </button>

          {/* Work Assignments Tab */}
          <button
            onClick={() => setActiveView('assignments')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'assignments'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Work Tasks</span>
            {pendingTasksCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeView === 'assignments' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {pendingTasksCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveView('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'analytics'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Visual Analytics</span>
          </button>

          <button
            onClick={() => setActiveView('stock')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'stock'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Warehouse className="w-3.5 h-3.5" />
            <span>Cable Stock</span>
          </button>

          <button
            onClick={() => setActiveView('other-stock')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'other-stock'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Other Materials Stock</span>
          </button>

          <button
            onClick={() => setActiveView('termination-spec')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'termination-spec'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cable className="w-3.5 h-3.5" />
            <span>Cable Termination Spec</span>
          </button>

          <button
            onClick={() => setActiveView('handover')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'handover'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Handover &amp; Punch List</span>
          </button>

          <button
            onClick={() => setActiveView('documents')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
              activeView === 'documents'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Report, Manual and Design</span>
          </button>
        </div>

        {/* Settings & Auth */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Assign Work Button - Staff Profile Only */}
          {isStaff && (
            <>
              <button
                onClick={() => openAssignWorkModal()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 active:scale-95"
                title="Assign new work to another staff member"
              >
                <UserCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">Assign Work</span>
              </button>
              {onOpenEntryCode && (
                <button
                  onClick={onOpenEntryCode}
                  title="Change Dashboard Entry Login Code (Admin & Staff)"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-750 border border-slate-700/80 rounded-lg text-xs font-semibold transition-colors"
                >
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Entry Code</span>
                </button>
              )}
            </>
          )}

          {/* Import Data button - Admin Profile Only */}
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setIsImportModalOpen(true)}
              title="Import Data from Excel, PDF, or Manual Entry (Admin Only)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-750 border border-slate-700/80 rounded-lg text-xs font-semibold transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Import</span>
            </button>
          )}

          {/* Settings button - Admin Profile Only */}
          {currentUser?.role === 'admin' && (
            <button
              id="open-settings-button"
              onClick={onOpenSettings}
              title="Database & Supabase Settings (Admin Only)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-750 border border-slate-700/80 rounded-lg text-xs font-semibold transition-colors"
            >
              <SettingsIcon className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">DB Settings</span>
            </button>
          )}

          {/* Staff Authentication / Profile Badge */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
            {currentUser ? (
              <div className="flex items-center gap-2">
                {/* Staff Edit History Quick Button */}
                <button
                  onClick={() => {
                    setProfileModalTab('history');
                    setIsLoginModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-750 border border-slate-700/80 rounded-xl text-xs font-semibold transition-all"
                  title="View Staff Edit History and Audit Trail"
                >
                  <History className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xl:inline">Edit History</span>
                </button>

                <button
                  onClick={() => {
                    setProfileModalTab('profile');
                    setIsLoginModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl text-left transition-all"
                  title="Click to view staff profile, permissions or edit history"
                >
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs border border-amber-500/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-[11px] font-bold text-white leading-tight">{currentUser.name}</div>
                    <div className="text-[9px] text-amber-400 font-medium leading-none">{currentUser.title}</div>
                  </div>
                </button>
                <button
                  onClick={() => logout()}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-xs font-semibold transition-colors"
                  title="Log out and switch to Viewer mode"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-extrabold transition-all shadow-md shadow-amber-500/20 active:scale-95"
                title="Log in as Engineer or Admin to change statuses and approve"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Staff Login</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
