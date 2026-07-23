/**
 * CommunityPath - Core TypeScript Types
 * Comprehensive data model for Community Corrections & Home Detention Pass Management
 */

export type UserRole =
  | 'participant'
  | 'case_manager'
  | 'senior_authoriser'
  | 'monitoring_officer'
  | 'provider'
  | 'admin'
  | 'auditor';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  organizationId?: string; // For providers
  assignedOfficerId?: string; // For participants
  createdAt: string;
}

export interface StaffProfile {
  id: string;
  userId: string;
  badgeNumber: string;
  department: string;
  roleTitle: string;
  assignedParticipantIds: string[];
}

export interface ProviderOrganisation {
  id: string;
  name: string;
  category: 'employment' | 'medical' | 'rehabilitation' | 'education' | 'legal' | 'community';
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  verified: boolean;
}

export interface ProviderUser {
  id: string;
  userId: string;
  organizationId: string;
  title: string;
}

export interface ApprovedResidence {
  id: string;
  address: string;
  lat: number;
  lng: number;
  geofenceRadiusMeters: number;
  phoneLandline?: string;
  approvedOccupants: string[];
  isPrimary: boolean;
}

export interface ApprovedLocation {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  geofenceRadiusMeters: number;
  contactName?: string;
  contactPhone?: string;
  providerId?: string;
}

export interface ExclusionZone {
  id: string;
  name: string;
  reason: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  activeFrom: string;
  activeTo?: string;
  severity: 'high' | 'medium' | 'strict_no_entry';
}

export interface OrderCondition {
  id: string;
  code: string;
  title: string;
  description: string;
  category: 'curfew' | 'drug_alcohol' | 'employment' | 'reporting' | 'exclusion' | 'program';
  mandatory: boolean;
}

export interface CommunityOrder {
  id: string;
  participantId: string;
  orderNumber: string;
  orderType: 'Home Detention Order' | 'Intensive Supervision Order' | 'Community Service Order' | 'Parole Order';
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'suspended' | 'under_review';
  assignedCaseManagerId: string;
  seniorAuthoriserId: string;
  curfewStartTime: string; // e.g. "20:00"
  curfewEndTime: string;   // e.g. "06:00"
  approvedResidence: ApprovedResidence;
  exclusionZones: ExclusionZone[];
  conditions: OrderCondition[];
}

export type ActivityCategory =
  | 'employment'
  | 'job_interview'
  | 'education'
  | 'rehabilitation'
  | 'medical'
  | 'legal'
  | 'essential_shopping'
  | 'cultural_family'
  | 'reporting'
  | 'other';

export type PassRequestStatus =
  | 'draft'
  | 'submitted'
  | 'more_info_required'
  | 'under_review'
  | 'escalated'
  | 'approved'
  | 'approved_with_conditions'
  | 'declined'
  | 'cancelled'
  | 'completed'
  | 'expired';

export type ApprovalLevel = 'standard' | 'exceptional';

export interface SupportingDocument {
  id: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadedAt: string;
  uploadedBy: string;
  url: string;
  description?: string;
}

export interface AdminCheckFlag {
  id: string;
  ruleCode: string;
  title: string;
  passed: boolean;
  severity: 'info' | 'warning' | 'requires_action';
  message: string;
}

export interface AdminChecksResult {
  checkedAt: string;
  allMandatoryPassed: boolean;
  requiresEscalation: boolean;
  flags: AdminCheckFlag[];
}

export interface PassRequest {
  id: string;
  participantId: string;
  participantName: string;
  category: ActivityCategory;
  reason: string;
  destinationName: string;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  appointmentStart: string; // ISO String
  appointmentFinish: string;
  requestedDepartureTime: string;
  requestedReturnTime: string;
  transportMethod: 'public_transport' | 'walking' | 'approved_vehicle' | 'bicycle' | 'taxi_rideshare';
  proposedTravelRoute?: string;
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'custom';
  providerName?: string;
  providerContactPhone?: string;
  supportingDocuments: SupportingDocument[];
  additionalNotes?: string;
  accessibilityRequirements?: string;
  status: PassRequestStatus;
  approvalLevel: ApprovalLevel;
  submittedAt: string;
  updatedAt: string;
  adminChecks: AdminChecksResult;
  assignedDecisionMakerId: string;
  moreInfoRequestedNotes?: string;
  declineReason?: string;
  escalationReason?: string;
  approvedConditions?: string[];
  amendedDepartureTime?: string;
  amendedReturnTime?: string;
  decidedByStaffId?: string;
  decidedAt?: string;
  policyReference?: string;
  overrideJustification?: string;
}

export interface CalendarEvent {
  id: string;
  participantId: string;
  passRequestId?: string;
  title: string;
  category: ActivityCategory | 'curfew';
  startTime: string;
  endTime: string;
  earliestDepartureTime: string;
  requiredArrivalWindow: string;
  requiredReturnTime: string;
  locationName: string;
  locationAddress: string;
  transportMethod: string;
  conditions: string[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'missed' | 'cancelled';
  remindersSent: string[];
}

export interface LocationEvent {
  id: string;
  participantId: string;
  participantName: string;
  timestamp: string;
  lat: number;
  lng: number;
  batteryLevelPercentage: number;
  gpsAccuracyMeters: number;
  isDeviceOnline: boolean;
  currentStatus: 'at_residence' | 'in_transit' | 'at_destination' | 'off_route' | 'outside_geofence' | 'late_return';
  alertType?:
    | 'possible_non_compliance'
    | 'gps_inaccuracy'
    | 'device_offline'
    | 'low_battery'
    | 'loss_of_coverage'
    | 'approved_schedule_change'
    | 'public_transport_delay'
    | 'medical_emergency';
  alertSeverity?: 'low' | 'medium' | 'high';
  requiresHumanReview: boolean;
  reviewStatus?: 'pending_review' | 'reviewed_resolved' | 'escalated_case_manager';
  reviewedByStaffId?: string;
  reviewedAt?: string;
  humanNotes?: string;
  delayReasonGivenByParticipant?: string;
}

export interface EmploymentRoster {
  id: string;
  providerOrgId: string;
  providerName: string;
  participantId: string;
  participantName: string;
  jobTitle: string;
  shiftStart: string;
  shiftEnd: string;
  locationAddress: string;
  status: 'proposed' | 'approved_by_cm' | 'declined_by_cm' | 'completed';
  submittedAt: string;
  notes?: string;
}

export interface AttendanceConfirmation {
  id: string;
  eventId: string;
  providerOrgId: string;
  participantId: string;
  appointmentTitle: string;
  scheduledTime: string;
  attended: boolean;
  actualArrivalTime?: string;
  actualDepartureTime?: string;
  notes?: string;
  submittedAt: string;
}

export interface CaseNote {
  id: string;
  participantId: string;
  authorStaffId: string;
  authorName: string;
  timestamp: string;
  category: 'routine' | 'pass_review' | 'incident' | 'rehabilitation' | 'employment' | 'sensitive';
  title: string;
  content: string;
  isConfidential: boolean;
}

export interface CasePlanGoal {
  id: string;
  participantId: string;
  title: string;
  category: 'employment' | 'education' | 'housing' | 'health_rehab' | 'community';
  targetCompletionDate: string;
  progressPercentage: number;
  status: 'not_started' | 'in_progress' | 'achieved';
  notes?: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  category?: 'pass_query' | 'appointment' | 'general' | 'emergency' | 'roster';
  attachments?: SupportingDocument[];
  readBy: string[];
}

export interface MessageThread {
  id: string;
  participantId: string;
  subject: string;
  category: string;
  participantName: string;
  participants: { userId: string; name: string; role: UserRole }[];
  lastMessageAt: string;
  lastMessageText: string;
  unreadCount: number;
}

export interface ConsentRecord {
  id: string;
  participantId: string;
  providerOrgId: string;
  providerOrgName: string;
  scope: 'roster_and_attendance' | 'appointment_scheduling' | 'employment_verification';
  grantedAt: string;
  expiresAt: string;
  status: 'active' | 'revoked' | 'expired';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'pass_update' | 'location_alert' | 'calendar_reminder' | 'message' | 'system';
  linkTarget?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string; // e.g. 'PASS_REQUEST_APPROVED', 'LOCATION_ALERT_REVIEWED', 'CASE_NOTE_CREATED'
  targetEntity: string; // e.g. 'PassRequest#PR-102'
  purpose: string; // Policy / duty justification
  ipAddress: string;
  details: string;
  sensitiveAccess: boolean;
}

export interface SystemSettings {
  highContrastMode: boolean;
  largeTextMode: boolean;
  plainLanguageMode: boolean;
  lowLiteracyMode: boolean;
  selectedLanguage: 'en' | 'en_plain' | 'indigenous_resource';
  simulatedGpsActive: boolean;
}
