/**
 * App.tsx - CommunityPath Main Application Root
 */

import React, { useState, useEffect } from 'react';
import { store } from './services/store';
import { Navbar } from './components/layout/Navbar';
import { AccessibilityBar } from './components/common/AccessibilityBar';
import { ParticipantDashboard } from './components/participant/ParticipantDashboard';
import { PassRequestModal } from './components/participant/PassRequestModal';
import { CalendarView } from './components/calendar/CalendarView';
import { LocationMapModule } from './components/location/LocationMapModule';
import { StaffDashboard } from './components/staff/StaffDashboard';
import { CaseManagementPage } from './components/staff/CaseManagementPage';
import { ProviderPortal } from './components/provider/ProviderPortal';
import { SecureMessagingModule } from './components/messaging/SecureMessagingModule';
import { AuditLogViewer } from './components/admin/AuditLogViewer';
import { SystemAdminModule } from './components/admin/SystemAdminModule';
import { EmergencyModal } from './components/common/EmergencyModal';

export default function App() {
  const [state, setState] = useState(store.getState());
  const [activeTab, setActiveTab] = useState<string>('p_dashboard');
  const [isNewPassModalOpen, setIsNewPassModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState(store.getState());
    });
    return () => unsubscribe();
  }, []);

  const currentUser = state.currentUser;
  const settings = state.settings;
  const notifications = state.notifications.filter((n) => n.userId === currentUser.id);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  // Handle Tab changes based on role
  useEffect(() => {
    switch (currentUser.role) {
      case 'participant':
        if (activeTab === 'staff_dashboard' || activeTab === 'system_admin' || activeTab === 'provider_portal') {
          setActiveTab('p_dashboard');
        }
        break;
      case 'case_manager':
      case 'senior_authoriser':
        if (activeTab === 'p_dashboard') {
          setActiveTab('staff_dashboard');
        }
        break;
      case 'monitoring_officer':
        if (activeTab === 'p_dashboard') {
          setActiveTab('map_view');
        }
        break;
      case 'provider':
        if (activeTab !== 'provider_portal' && activeTab !== 'messages') {
          setActiveTab('provider_portal');
        }
        break;
      case 'admin':
        if (activeTab === 'p_dashboard') {
          setActiveTab('system_admin');
        }
        break;
      case 'auditor':
        if (activeTab === 'p_dashboard') {
          setActiveTab('audit_log');
        }
        break;
    }
  }, [currentUser.role]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'p_dashboard':
        return (
          <ParticipantDashboard
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenNewPassModal={() => setIsNewPassModalOpen(true)}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );

      case 'calendar':
        return <CalendarView />;

      case 'new_pass':
        return (
          <div className="py-8">
            <PassRequestModal isOpen={true} onClose={() => setActiveTab('p_dashboard')} />
          </div>
        );

      case 'map_view':
        return <LocationMapModule />;

      case 'messages':
        return <SecureMessagingModule />;

      case 'conditions':
      case 'case_management':
        return <CaseManagementPage />;

      case 'staff_dashboard':
      case 'approval_queue':
        return <StaffDashboard />;

      case 'provider_portal':
        return <ProviderPortal />;

      case 'system_admin':
      case 'docs':
        return <SystemAdminModule />;

      case 'audit_log':
        return <AuditLogViewer />;

      default:
        return (
          <ParticipantDashboard
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenNewPassModal={() => setIsNewPassModalOpen(true)}
            onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
          />
        );
    }
  };

  return (
    <div
      className={`min-h-screen bg-slate-100 text-slate-900 font-sans transition-all ${
        settings.highContrastMode ? 'contrast-125 bg-slate-950 text-white' : ''
      } ${settings.largeTextMode ? 'text-lg' : 'text-sm'}`}
    >
      {/* WCAG 2.2 AA Accessibility Control Bar */}
      <AccessibilityBar
        settings={settings}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
      />

      {/* Main Top Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        notifications={notifications}
        unreadCount={unreadNotifCount}
      />

      {/* Main Page Body Container */}
      <main className="p-4 md:p-6 max-w-7xl mx-auto">{renderTabContent()}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <div>
            <strong>CommunityPath Prototype</strong> — Case Management & Workflow System
          </div>
          <div className="text-[11px] text-slate-400">
            This prototype is a workflow demonstration and does not replace official electronic-monitoring hardware. All decision processes require human officer review.
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <PassRequestModal
        isOpen={isNewPassModalOpen}
        onClose={() => setIsNewPassModalOpen(false)}
      />

      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
      />
    </div>
  );
}
