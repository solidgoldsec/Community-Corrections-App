/**
 * Navbar - Main Top Header & Navigation Bar
 */

import React, { useState } from 'react';
import {
  Shield,
  User,
  Bell,
  CheckCircle2,
  Calendar,
  MapPin,
  ClipboardList,
  MessageSquare,
  Building2,
  Lock,
  FileCheck2,
  Settings,
  ChevronDown,
  Info,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { store } from '../../services/store';
import { UserRole, Notification } from '../../types';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  notifications: Notification[];
  unreadCount: number;
}

export const Navbar: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  notifications,
  unreadCount,
}) => {
  const state = store.getState();
  const currentUser = state.currentUser;
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'participant', label: '1. Participant View', desc: 'Marcus Vance (Home Detention)' },
    { role: 'case_manager', label: '2. Case Manager View', desc: 'Rebecca Croft (Correctional Staff)' },
    { role: 'senior_authoriser', label: '3. Senior Authoriser View', desc: 'Director Helen Zhang (Manager)' },
    { role: 'monitoring_officer', label: '4. Monitoring Centre View', desc: 'Officer James Miller (Location Review)' },
    { role: 'provider', label: '5. Approved Provider View', desc: 'WorkReady Employment Services' },
    { role: 'admin', label: '6. System Administrator', desc: 'Security, Config & Rules' },
    { role: 'auditor', label: '7. Read-only Auditor View', desc: 'Inspectorate & Compliance Log' },
  ];

  // Role-appropriate tab filtering
  const getNavTabs = () => {
    switch (currentUser.role) {
      case 'participant':
        return [
          { id: 'p_dashboard', label: 'My Dashboard', icon: Shield },
          { id: 'calendar', label: 'Calendar & Movement Plan', icon: Calendar },
          { id: 'new_pass', label: 'Request Pass', icon: FileCheck2 },
          { id: 'map_view', label: 'Residence & Routes Map', icon: MapPin },
          { id: 'messages', label: 'Secure Messages', icon: MessageSquare },
          { id: 'conditions', label: 'Order & Conditions', icon: Lock },
        ];

      case 'case_manager':
        return [
          { id: 'staff_dashboard', label: 'Staff Operational Dashboard', icon: Shield },
          { id: 'approval_queue', label: 'Pass Approval Queue', icon: ClipboardList },
          { id: 'case_management', label: 'Participant Cases', icon: User },
          { id: 'map_view', label: 'Movement & Geofence Review', icon: MapPin },
          { id: 'messages', label: 'Messages', icon: MessageSquare },
          { id: 'audit_log', label: 'Audit Timeline', icon: Lock },
        ];

      case 'senior_authoriser':
        return [
          { id: 'staff_dashboard', label: 'Authoriser Dashboard', icon: Shield },
          { id: 'approval_queue', label: 'Exceptional Approval Queue', icon: AlertTriangle },
          { id: 'case_management', label: 'Case Management Review', icon: User },
          { id: 'audit_log', label: 'Audit Timeline', icon: Lock },
          { id: 'docs', label: 'Policy & System Docs', icon: Info },
        ];

      case 'monitoring_officer':
        return [
          { id: 'map_view', label: 'Human Review Location Queue', icon: MapPin },
          { id: 'staff_dashboard', label: 'Monitoring Overview', icon: Shield },
          { id: 'audit_log', label: 'Audit Log', icon: Lock },
        ];

      case 'provider':
        return [
          { id: 'provider_portal', label: 'Approved Provider Portal', icon: Building2 },
          { id: 'messages', label: 'Corrections Staff Messages', icon: MessageSquare },
        ];

      case 'admin':
        return [
          { id: 'system_admin', label: 'System Admin & Config', icon: Settings },
          { id: 'approval_queue', label: 'Approval Queue Test', icon: ClipboardList },
          { id: 'audit_log', label: 'Audit Log Viewer', icon: Lock },
          { id: 'docs', label: 'Architecture & Rules', icon: Info },
        ];

      case 'auditor':
        return [
          { id: 'audit_log', label: 'Tamper-Evident Audit Viewer', icon: Lock },
          { id: 'case_management', label: 'Auditable Cases View', icon: User },
          { id: 'docs', label: 'Threat Model & Privacy', icon: Info },
        ];

      default:
        return [{ id: 'p_dashboard', label: 'Dashboard', icon: Shield }];
    }
  };

  const currentRoleObj = roles.find((r) => r.role === currentUser.role);

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-emerald-600 to-teal-500 text-white p-2.5 rounded-xl shadow-lg flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                CommunityPath
              </h1>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-slate-700">
                MVP Prototype
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Community Corrections & Home Detention Pass Management
            </p>
          </div>
        </div>

        {/* Right Side Controls: Role Switcher & Notifications */}
        <div className="flex items-center gap-3">
          {/* Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs px-3 py-2 rounded-lg border border-slate-700 flex items-center gap-2 transition-all shadow-sm"
              aria-label="Switch User Role View"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="text-left">
                <div className="font-bold text-[11px] text-emerald-300 uppercase tracking-wide">
                  {currentUser.role.replace('_', ' ')}
                </div>
                <div className="text-[11px] text-slate-300 font-normal">
                  {currentUser.name}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
            </button>

            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1">
                <div className="px-4 py-2 border-b border-slate-800 bg-slate-950/60 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-200">Switch Prototype View Role</span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                  {roles.map((item) => (
                    <button
                      key={item.role}
                      onClick={() => {
                        store.setCurrentRole(item.role);
                        setShowRoleDropdown(false);
                        // Default tab transition per role
                        if (item.role === 'participant') setActiveTab('p_dashboard');
                        else if (item.role === 'case_manager') setActiveTab('approval_queue');
                        else if (item.role === 'senior_authoriser') setActiveTab('approval_queue');
                        else if (item.role === 'monitoring_officer') setActiveTab('map_view');
                        else if (item.role === 'provider') setActiveTab('provider_portal');
                        else if (item.role === 'admin') setActiveTab('system_admin');
                        else if (item.role === 'auditor') setActiveTab('audit_log');
                      }}
                      className={`w-full text-left px-4 py-2.5 transition-colors flex items-start gap-2.5 ${
                        currentUser.role === item.role
                          ? 'bg-emerald-950/40 border-l-4 border-emerald-500 text-white'
                          : 'hover:bg-slate-800/80 text-slate-300'
                      }`}
                    >
                      <div className="mt-0.5">
                        {currentUser.role === item.role ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-600" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-100">{item.label}</div>
                        <div className="text-[11px] text-slate-400">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-lg border border-slate-700 text-slate-300 relative transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Notifications</span>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                    {notifications.length} total
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-slate-400 text-center">No notifications</div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => store.markNotificationRead(n.id)}
                        className={`p-3 text-xs cursor-pointer transition-colors ${
                          !n.read ? 'bg-slate-800/60 font-medium' : 'hover:bg-slate-800/30 text-slate-400'
                        }`}
                      >
                        <div className="font-bold text-slate-200 mb-0.5">{n.title}</div>
                        <div className="text-slate-300 leading-snug">{n.message}</div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <nav className="bg-slate-950/80 border-t border-slate-800/80 px-4 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex gap-1 py-1.5">
          {getNavTabs().map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
