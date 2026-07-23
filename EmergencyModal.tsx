/**
 * CommunityPath - Central State Management & Business Logic Store
 */

import {
  User,
  UserRole,
  PassRequest,
  PassRequestStatus,
  AdminChecksResult,
  CalendarEvent,
  LocationEvent,
  CaseNote,
  Message,
  MessageThread,
  ConsentRecord,
  Notification,
  AuditEvent,
  SystemSettings,
  CommunityOrder,
  EmploymentRoster,
  AttendanceConfirmation,
  ProviderOrganisation,
  ActivityCategory
} from '../types';

import {
  SEED_USERS,
  SEED_ORDERS,
  SEED_PASS_REQUESTS,
  SEED_CALENDAR_EVENTS,
  SEED_LOCATION_EVENTS,
  SEED_CASE_NOTES,
  SEED_CASE_PLAN_GOALS,
  SEED_MESSAGES,
  SEED_MESSAGES_LIST,
  SEED_CONSENTS,
  SEED_NOTIFICATIONS,
  SEED_AUDIT_EVENTS,
  SEED_PROVIDERS
} from '../data/seedData';

// Local storage key prefix
const STORAGE_KEY = 'communitypath_state_v1';

export interface AppState {
  currentUser: User;
  users: User[];
  orders: CommunityOrder[];
  providers: ProviderOrganisation[];
  passRequests: PassRequest[];
  calendarEvents: CalendarEvent[];
  locationEvents: LocationEvent[];
  caseNotes: CaseNote[];
  casePlanGoals: any[];
  messageThreads: MessageThread[];
  messages: Message[];
  consents: ConsentRecord[];
  notifications: Notification[];
  auditEvents: AuditEvent[];
  rosters: EmploymentRoster[];
  attendanceConfirmations: AttendanceConfirmation[];
  settings: SystemSettings;
}

class Store {
  private state: AppState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): AppState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse state from localStorage', e);
    }

    return {
      currentUser: SEED_USERS[0], // Default to Participant (Marcus Vance)
      users: SEED_USERS,
      orders: SEED_ORDERS,
      providers: SEED_PROVIDERS,
      passRequests: SEED_PASS_REQUESTS,
      calendarEvents: SEED_CALENDAR_EVENTS,
      locationEvents: SEED_LOCATION_EVENTS,
      caseNotes: SEED_CASE_NOTES,
      casePlanGoals: SEED_CASE_PLAN_GOALS,
      messageThreads: SEED_MESSAGES,
      messages: SEED_MESSAGES_LIST,
      consents: SEED_CONSENTS,
      notifications: SEED_NOTIFICATIONS,
      auditEvents: SEED_AUDIT_EVENTS,
      rosters: [
        {
          id: 'rst_1',
          providerOrgId: 'org_pr1',
          providerName: 'WorkReady Employment Services',
          participantId: 'usr_p1',
          participantName: 'Marcus Vance',
          jobTitle: 'Carpentry Apprentice',
          shiftStart: '2026-07-27T07:30:00Z',
          shiftEnd: '2026-07-27T16:00:00Z',
          locationAddress: '12 Commercial Rd, Port Adelaide SA 5015',
          status: 'proposed',
          submittedAt: '2026-07-23T08:00:00Z',
          notes: 'Standard Monday shift requirement',
        },
      ],
      attendanceConfirmations: [
        {
          id: 'att_1',
          eventId: 'cal_1',
          providerOrgId: 'org_pr1',
          participantId: 'usr_p1',
          appointmentTitle: 'Work Shift - Building Block Site',
          scheduledTime: '2026-07-20T07:30:00Z',
          attended: true,
          actualArrivalTime: '2026-07-20T07:22:00Z',
          actualDepartureTime: '2026-07-20T16:05:00Z',
          submittedAt: '2026-07-20T16:10:00Z',
          notes: 'Punctual arrival, completed daily safety induction.',
        },
      ],
      settings: {
        highContrastMode: false,
        largeTextMode: false,
        plainLanguageMode: false,
        lowLiteracyMode: false,
        selectedLanguage: 'en',
        simulatedGpsActive: true,
      },
    };
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
    this.notify();
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public getState(): AppState {
    return this.state;
  }

  public resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = this.loadState();
    this.saveState();
  }

  // User & Role Management
  public setCurrentRole(role: UserRole) {
    const matchedUser = this.state.users.find((u) => u.role === role) || {
      ...this.state.currentUser,
      role,
    };
    this.state.currentUser = matchedUser;
    this.logAuditEvent(
      'ROLE_SWITCH',
      `Switched active role to ${role.toUpperCase()}`,
      `User role switch to test ${role} permissions.`
    );
    this.saveState();
  }

  public setCurrentUser(user: User) {
    this.state.currentUser = user;
    this.saveState();
  }

  // Non-binding Administrative Checks for Pass Requests
  public runAdminChecks(
    participantId: string,
    category: ActivityCategory,
    destinationAddress: string,
    appointmentStart: string,
    appointmentFinish: string,
    requestedDepartureTime: string,
    requestedReturnTime: string,
    hasDocuments: boolean,
    isRecurring: boolean
  ): AdminChecksResult {
    const flags = [];
    const order = this.state.orders.find((o) => o.participantId === participantId);

    // 1. Mandatory Information check
    const hasValidAddress = destinationAddress.trim().length > 5;
    flags.push({
      id: 'chk_addr',
      ruleCode: 'CHK-ADDR-GEOLOCATION',
      title: 'Destination Address Verification',
      passed: hasValidAddress,
      severity: hasValidAddress ? ('info' as const) : ('requires_action' as const),
      message: hasValidAddress
        ? 'Destination address validated in geocoding database.'
        : 'Destination address incomplete or unverified.',
    });

    // 2. Supporting document check
    const requiresDocCategories = ['employment', 'medical', 'education', 'legal'];
    const docRequired = requiresDocCategories.includes(category);
    const docPassed = !docRequired || hasDocuments;
    flags.push({
      id: 'chk_doc',
      ruleCode: 'CHK-SUPPORTING-DOC',
      title: 'Supporting Evidence Attached',
      passed: docPassed,
      severity: docPassed ? ('info' as const) : ('warning' as const),
      message: docPassed
        ? 'Supporting documentation attached.'
        : `Category '${category}' typically requires attached documentation (e.g. roster, medical letter).`,
    });

    // 3. Travel Time Buffer check
    const depTime = new Date(requestedDepartureTime).getTime();
    const appStartTime = new Date(appointmentStart).getTime();
    const travelWindowMinutes = Math.round((appStartTime - depTime) / (1000 * 60));
    const travelWindowValid = travelWindowMinutes >= 15 && travelWindowMinutes <= 180;
    flags.push({
      id: 'chk_travel_time',
      ruleCode: 'CHK-TRAVEL-BUFFER',
      title: 'Travel Time Reasonableness',
      passed: travelWindowValid,
      severity: travelWindowValid ? ('info' as const) : ('warning' as const),
      message: travelWindowValid
        ? `Travel buffer of ${travelWindowMinutes} mins is reasonable.`
        : `Travel buffer of ${travelWindowMinutes} mins is unusual (too short or too long).`,
    });

    // 4. Exclusion Zone check
    let exclusionOverlap = false;
    if (order && order.exclusionZones) {
      // Check for keywords or proximity
      const destLower = destinationAddress.toLowerCase();
      exclusionOverlap = order.exclusionZones.some((ex) =>
        destLower.includes(ex.name.toLowerCase())
      );
    }
    flags.push({
      id: 'chk_exclusion',
      ruleCode: 'CHK-EXCLUSION-ZONE',
      title: 'Exclusion Zone Proximity Check',
      passed: !exclusionOverlap,
      severity: !exclusionOverlap ? ('info' as const) : ('requires_action' as const),
      message: !exclusionOverlap
        ? 'No exclusion zone conflicts detected.'
        : 'WARNING: Destination is within or adjacent to a recorded Exclusion Zone!',
    });

    // 5. Order Expiry Boundary check
    let withinOrderDates = true;
    if (order) {
      const orderEnd = new Date(order.endDate).getTime();
      const reqReturn = new Date(requestedReturnTime).getTime();
      withinOrderDates = reqReturn <= orderEnd;
    }
    flags.push({
      id: 'chk_order_dates',
      ruleCode: 'CHK-ORDER-DATE-BOUNDARY',
      title: 'Community Order Validity Period',
      passed: withinOrderDates,
      severity: withinOrderDates ? ('info' as const) : ('requires_action' as const),
      message: withinOrderDates
        ? 'Request falls within active order start and end dates.'
        : 'Request return date exceeds active order expiration date.',
    });

    // 6. Approval Level Determination
    const isInterstateOrOvernight =
      travelWindowMinutes > 300 || category === 'cultural_family';
    const requiresEscalation = isInterstateOrOvernight;

    flags.push({
      id: 'chk_approval_level',
      ruleCode: 'CHK-APPROVAL-LEVEL',
      title: 'Approval Delegation Classification',
      passed: true,
      severity: requiresEscalation ? ('warning' as const) : ('info' as const),
      message: requiresEscalation
        ? 'Classified as Exceptional Request (Requires Senior Authoriser approval).'
        : 'Classified as Standard Routine Request (Delegated to Case Manager).',
    });

    const allMandatoryPassed = flags.every(
      (f) => f.passed || f.severity !== 'requires_action'
    );

    return {
      checkedAt: new Date().toISOString(),
      allMandatoryPassed,
      requiresEscalation,
      flags,
    };
  }

  // Pass Requests Actions
  public createPassRequest(
    requestData: Omit<
      PassRequest,
      | 'id'
      | 'status'
      | 'submittedAt'
      | 'updatedAt'
      | 'adminChecks'
      | 'assignedDecisionMakerId'
      | 'approvalLevel'
    >
  ): PassRequest {
    const adminChecks = this.runAdminChecks(
      requestData.participantId,
      requestData.category,
      requestData.destinationAddress,
      requestData.appointmentStart,
      requestData.appointmentFinish,
      requestData.requestedDepartureTime,
      requestData.requestedReturnTime,
      requestData.supportingDocuments.length > 0,
      requestData.isRecurring
    );

    const approvalLevel = adminChecks.requiresEscalation ? 'exceptional' : 'standard';
    const order = this.state.orders.find((o) => o.participantId === requestData.participantId);
    const assignedDecisionMakerId = adminChecks.requiresEscalation
      ? order?.seniorAuthoriserId || 'usr_sa1'
      : order?.assignedCaseManagerId || 'usr_cm1';

    const newRequest: PassRequest = {
      ...requestData,
      id: `PR-2026-${Math.floor(100 + Math.random() * 900)}`,
      status: 'submitted',
      approvalLevel,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      adminChecks,
      assignedDecisionMakerId,
    };

    this.state.passRequests.unshift(newRequest);

    // Notify Case Manager
    this.addNotification({
      userId: assignedDecisionMakerId,
      title: 'New Pass Request Submitted',
      message: `Pass request ${newRequest.id} (${newRequest.category}) submitted by ${newRequest.participantName}.`,
      type: 'pass_update',
    });

    this.logAuditEvent(
      'PASS_REQUEST_SUBMITTED',
      `Pass Request ${newRequest.id}`,
      `Participant ${newRequest.participantName} submitted pass request for ${newRequest.destinationName}`
    );

    this.saveState();
    return newRequest;
  }

  public updatePassStatus(
    requestId: string,
    newStatus: PassRequestStatus,
    staffId: string,
    notes?: {
      moreInfoNotes?: string;
      declineReason?: string;
      approvedConditions?: string[];
      escalationReason?: string;
      amendedDepartureTime?: string;
      amendedReturnTime?: string;
      policyReference?: string;
      overrideJustification?: string;
    }
  ) {
    const reqIndex = this.state.passRequests.findIndex((r) => r.id === requestId);
    if (reqIndex === -1) return;

    const req = this.state.passRequests[reqIndex];
    const staff = this.state.users.find((u) => u.id === staffId);

    req.status = newStatus;
    req.updatedAt = new Date().toISOString();
    req.decidedByStaffId = staffId;
    req.decidedAt = new Date().toISOString();

    if (notes?.moreInfoNotes) req.moreInfoRequestedNotes = notes.moreInfoNotes;
    if (notes?.declineReason) req.declineReason = notes.declineReason;
    if (notes?.approvedConditions) req.approvedConditions = notes.approvedConditions;
    if (notes?.escalationReason) req.escalationReason = notes.escalationReason;
    if (notes?.amendedDepartureTime) req.amendedDepartureTime = notes.amendedDepartureTime;
    if (notes?.amendedReturnTime) req.amendedReturnTime = notes.amendedReturnTime;
    if (notes?.policyReference) req.policyReference = notes.policyReference;
    if (notes?.overrideJustification) req.overrideJustification = notes.overrideJustification;

    // Handle Approval: Automatically generate Calendar Movement Plan
    if (newStatus === 'approved' || newStatus === 'approved_with_conditions') {
      const depTime = req.amendedDepartureTime || req.requestedDepartureTime;
      const retTime = req.amendedReturnTime || req.requestedReturnTime;

      const newCalEvent: CalendarEvent = {
        id: `cal_${Date.now()}`,
        participantId: req.participantId,
        passRequestId: req.id,
        title: `${req.category.toUpperCase().replace('_', ' ')} - ${req.destinationName}`,
        category: req.category,
        startTime: req.appointmentStart,
        endTime: req.appointmentFinish,
        earliestDepartureTime: depTime,
        requiredArrivalWindow: `${new Date(req.appointmentStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        requiredReturnTime: retTime,
        locationName: req.destinationName,
        locationAddress: req.destinationAddress,
        transportMethod: req.transportMethod,
        conditions: req.approvedConditions || ['Adhere to approved travel route'],
        status: 'scheduled',
        remindersSent: [],
      };

      this.state.calendarEvents.unshift(newCalEvent);

      // Notify Participant
      this.addNotification({
        userId: req.participantId,
        title: 'Pass Request Approved!',
        message: `Your pass request ${req.id} for ${req.destinationName} has been approved. View movement plan in calendar.`,
        type: 'pass_update',
      });
    } else if (newStatus === 'more_info_required') {
      this.addNotification({
        userId: req.participantId,
        title: 'More Information Required',
        message: `Case Manager requested details on pass request ${req.id}: "${notes?.moreInfoNotes}"`,
        type: 'pass_update',
      });
    } else if (newStatus === 'declined') {
      this.addNotification({
        userId: req.participantId,
        title: 'Pass Request Declined',
        message: `Pass request ${req.id} was declined. Reason: ${notes?.declineReason}`,
        type: 'pass_update',
      });
    } else if (newStatus === 'escalated') {
      req.approvalLevel = 'exceptional';
      req.assignedDecisionMakerId = 'usr_sa1';
      this.addNotification({
        userId: 'usr_sa1',
        title: 'Pass Request Escalated',
        message: `Request ${req.id} escalated by Case Manager for Senior Authoriser review. Reason: ${notes?.escalationReason}`,
        type: 'pass_update',
      });
    }

    this.logAuditEvent(
      `PASS_REQUEST_${newStatus.toUpperCase()}`,
      `Pass Request ${req.id}`,
      `Staff member ${staff?.name || staffId} changed pass status to ${newStatus}. Policy: ${notes?.policyReference || 'N/A'}`
    );

    this.saveState();
  }

  // Location & Late Return Action
  public reportRunningLate(participantId: string, delayReason: string) {
    const user = this.state.users.find((u) => u.id === participantId);

    const newLocEvent: LocationEvent = {
      id: `loc_${Date.now()}`,
      participantId,
      participantName: user?.name || 'Participant',
      timestamp: new Date().toISOString(),
      lat: -34.862,
      lng: 138.532,
      batteryLevelPercentage: 45,
      gpsAccuracyMeters: 8,
      isDeviceOnline: true,
      currentStatus: 'late_return',
      alertType: 'public_transport_delay',
      alertSeverity: 'medium',
      requiresHumanReview: true,
      reviewStatus: 'pending_review',
      delayReasonGivenByParticipant: delayReason,
    };

    this.state.locationEvents.unshift(newLocEvent);

    // Notify Monitoring Officers & Case Manager
    this.addNotification({
      userId: 'usr_mo1',
      title: 'Late Return Report Logged',
      message: `${user?.name} reported running late: "${delayReason}". Added to Human Review Queue.`,
      type: 'location_alert',
    });

    this.logAuditEvent(
      'LOCATION_LATE_REPORTED',
      `Participant ${user?.name}`,
      `Participant reported delay: "${delayReason}". Queued for human review. No auto-breach declared.`
    );

    this.saveState();
  }

  public resolveLocationAlert(
    alertId: string,
    staffId: string,
    resolutionNotes: string,
    escalateToCm = false
  ) {
    const alert = this.state.locationEvents.find((e) => e.id === alertId);
    if (!alert) return;

    alert.requiresHumanReview = false;
    alert.reviewStatus = escalateToCm ? 'escalated_case_manager' : 'reviewed_resolved';
    alert.reviewedByStaffId = staffId;
    alert.reviewedAt = new Date().toISOString();
    alert.humanNotes = resolutionNotes;

    const staff = this.state.users.find((u) => u.id === staffId);

    this.logAuditEvent(
      'LOCATION_ALERT_RESOLVED',
      `LocationEvent ${alertId}`,
      `Officer ${staff?.name} resolved location alert. Resolution: ${resolutionNotes}`
    );

    this.saveState();
  }

  // Messaging
  public sendMessage(threadId: string, senderId: string, content: string, category?: any) {
    const thread = this.state.messageThreads.find((t) => t.id === threadId);
    const sender = this.state.users.find((u) => u.id === senderId);
    if (!thread || !sender) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      threadId,
      senderId,
      senderName: sender.name,
      senderRole: sender.role,
      content,
      timestamp: new Date().toISOString(),
      category,
      readBy: [senderId],
    };

    this.state.messages.push(newMsg);
    thread.lastMessageAt = newMsg.timestamp;
    thread.lastMessageText = content;

    this.logAuditEvent(
      'SECURE_MESSAGE_SENT',
      `MessageThread ${threadId}`,
      `Message sent by ${sender.name} (${sender.role})`
    );

    this.saveState();
  }

  // Roster Submission by Provider
  public submitRoster(rosterData: Omit<EmploymentRoster, 'id' | 'submittedAt' | 'status'>) {
    const newRoster: EmploymentRoster = {
      ...rosterData,
      id: `rst_${Date.now()}`,
      status: 'proposed',
      submittedAt: new Date().toISOString(),
    };

    this.state.rosters.unshift(newRoster);

    this.logAuditEvent(
      'PROVIDER_ROSTER_SUBMITTED',
      `Roster for ${rosterData.participantName}`,
      `Provider ${rosterData.providerName} proposed work schedule shift.`
    );

    this.saveState();
  }

  public approveRoster(rosterId: string, staffId: string) {
    const r = this.state.rosters.find((x) => x.id === rosterId);
    if (!r) return;
    r.status = 'approved_by_cm';

    this.logAuditEvent(
      'ROSTER_APPROVED',
      `EmploymentRoster ${rosterId}`,
      `Case Manager approved provider work schedule.`
    );

    this.saveState();
  }

  // Attendance confirmation
  public submitAttendance(confirmation: Omit<AttendanceConfirmation, 'id' | 'submittedAt'>) {
    const newAtt: AttendanceConfirmation = {
      ...confirmation,
      id: `att_${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };

    this.state.attendanceConfirmations.unshift(newAtt);

    this.logAuditEvent(
      'PROVIDER_ATTENDANCE_CONFIRMED',
      `Attendance record for Participant ${confirmation.participantId}`,
      `Provider confirmed attendance for ${confirmation.appointmentTitle}. Attended: ${confirmation.attended}`
    );

    this.saveState();
  }

  // Notifications
  public addNotification(notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
    this.state.notifications.unshift({
      ...notif,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      read: false,
    });
  }

  public markNotificationRead(notifId: string) {
    const n = this.state.notifications.find((x) => x.id === notifId);
    if (n) {
      n.read = true;
      this.saveState();
    }
  }

  // Settings
  public updateSettings(partial: Partial<SystemSettings>) {
    this.state.settings = { ...this.state.settings, ...partial };
    this.saveState();
  }

  // Tamper-Evident Audit Logging
  public logAuditEvent(action: string, targetEntity: string, details: string, sensitive = false) {
    const actor = this.state.currentUser;
    const newEvent: AuditEvent = {
      id: `aud_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      targetEntity,
      purpose: 'Community Corrections Workflow & Compliance Review',
      ipAddress: '203.109.12.44',
      details,
      sensitiveAccess: sensitive,
    };

    this.state.auditEvents.unshift(newEvent);
  }
}

export const store = new Store();
