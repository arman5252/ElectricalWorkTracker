import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ScheduleStats } from './components/ScheduleStats';
import { ScheduleView } from './components/ScheduleView';
import { VisualChartsView } from './components/VisualChartsView';
import { CableStockView } from './components/CableStockView';
import { OtherMaterialsStockView } from './components/OtherMaterialsStockView';
import { CableTerminationSpecsView } from './components/CableTerminationSpecsView';
import { HandoverChecklistView } from './components/HandoverChecklistView';
import { ReportManualDesignView } from './components/ReportManualDesignView';
import { WorkAssignmentsView } from './components/WorkAssignmentsView';
import { CableDetailModal } from './components/CableDetailModal';
import { AssignWorkModal } from './components/AssignWorkModal';
import { GoogleSyncModal } from './components/GoogleSyncModal';
import { DataImportModal } from './components/DataImportModal';
import { LoginModal } from './components/LoginModal';
import { EntryGate } from './components/EntryGate';
import { EntryCodeModal } from './components/EntryCodeModal';
import { ToastContainer } from './components/ToastContainer';
import { ErrorBoundary } from './components/ErrorBoundary';

export const App: React.FC = () => {
  const { 
    activeView, 
    isLoginModalOpen, 
    setIsLoginModalOpen, 
    isImportModalOpen, 
    setIsImportModalOpen, 
    isAssignModalOpen,
    setIsAssignModalOpen,
    currentUser,
    isStaff
  } = useApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEntryCodeOpen, setIsEntryCodeOpen] = useState(false);
  const [isGatePassed, setIsGatePassed] = useState(false);

  if (!isGatePassed) {
    return (
      <>
        <EntryGate onVerified={() => setIsGatePassed(true)} />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-[#0f172a] selection:bg-sky-500/20 selection:text-sky-900 engineering-grid">
      {/* Top Navbar */}
      <Navbar
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenEntryCode={() => setIsEntryCodeOpen(true)}
      />

      {/* Main Container - Full Widescreen for 14-Column Engineering Spreadsheet */}
      <main className="flex-1 max-w-[1920px] mx-auto w-full p-3 sm:p-5 lg:p-6 space-y-5">
        {activeView === 'schedule' && (
          <ErrorBoundary fallbackTitle="Error Loading Statistics Bar">
            {/* KPI & Quick Status Bar */}
            <ScheduleStats />
          </ErrorBoundary>
        )}

        {/* Dynamic View with Error Boundary to prevent black screen */}
        <ErrorBoundary fallbackTitle="Error Rendering Active View">
          {activeView === 'schedule' && <ScheduleView />}
          {activeView === 'assignments' && <WorkAssignmentsView />}
          {activeView === 'analytics' && <VisualChartsView />}
          {activeView === 'stock' && <CableStockView />}
          {activeView === 'other-stock' && <OtherMaterialsStockView />}
          {activeView === 'termination-spec' && <CableTerminationSpecsView />}
          {activeView === 'handover' && <HandoverChecklistView />}
          {activeView === 'documents' && <ReportManualDesignView />}
        </ErrorBoundary>
      </main>

      {/* Modals & Dialogs protected by ErrorBoundary */}
      <ErrorBoundary fallbackTitle="Modal Display Error">
        {/* Cable Details Drawer / Inspection Modal */}
        <CableDetailModal />

        {/* Work Assignment Modal - Assign Work to Staff (Staff Profile Only) */}
        {isStaff && (
          <AssignWorkModal
            isOpen={isAssignModalOpen}
            onClose={() => setIsAssignModalOpen(false)}
          />
        )}

        {/* Google Spreadsheet & Drive Cloud Integration Modal - Admin Profile Only */}
        {currentUser?.role === 'admin' && (
          <GoogleSyncModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}

        {/* Staff Authentication Login Modal */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
        />

        {/* Engineering Data Import & Manual Entry Modal (Admin Only) */}
        {currentUser?.role === 'admin' && (
          <DataImportModal
            isOpen={isImportModalOpen}
            onClose={() => setIsImportModalOpen(false)}
          />
        )}

        {/* Entry Login Code Management Modal (Admin & Staff) */}
        {isStaff && (
          <EntryCodeModal
            isOpen={isEntryCodeOpen}
            onClose={() => setIsEntryCodeOpen(false)}
          />
        )}
      </ErrorBoundary>

      {/* Toast Alerts */}
      <ToastContainer />
    </div>
  );
};

export default App;
