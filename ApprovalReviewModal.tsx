/**
 * CommunityPath - Mock Integration Adapters
 * Clean interfaces for external system synchronisation (Workforce Australia, Medical Systems, EM Platform).
 */

export interface AdapterHealth {
  systemName: string;
  category: string;
  status: 'connected' | 'degraded' | 'mock_mode';
  lastSyncTimestamp: string;
  endpointUrl: string;
}

export const MOCK_ADAPTER_STATUSES: AdapterHealth[] = [
  {
    systemName: 'Workforce Australia (Employment Services API)',
    category: 'Employment & Provider Services',
    status: 'mock_mode',
    lastSyncTimestamp: new Date().toISOString(),
    endpointUrl: 'https://api.workforceaustralia.gov.au/v1/roster-sync',
  },
  {
    systemName: 'SA Health Clinical Appointment Sync',
    category: 'Medical & Rehab Systems',
    status: 'mock_mode',
    lastSyncTimestamp: new Date().toISOString(),
    endpointUrl: 'https://api.health.sa.gov.au/v2/appointments',
  },
  {
    systemName: 'Electronic Monitoring Platform (EM-Link Sync)',
    category: 'Hardware & Location Telemetry',
    status: 'mock_mode',
    lastSyncTimestamp: new Date().toISOString(),
    endpointUrl: 'https://emlink.corrections.gov.au/api/telemetry',
  },
  {
    systemName: 'TAFE SA Education Enrollment Portal',
    category: 'Education & VET',
    status: 'mock_mode',
    lastSyncTimestamp: new Date().toISOString(),
    endpointUrl: 'https://api.tafesa.edu.au/v1/attendance',
  },
];

export class MockAdaptersService {
  public static async syncRosterFromEmploymentSystem(participantId: string) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          syncedCount: 2,
          message: 'Successfully retrieved 2 shifts from Workforce Australia provider portal.',
        });
      }, 600);
    });
  }

  public static async syncMedicalAppointments(participantId: string) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          syncedCount: 1,
          message: 'Synced 1 appointment with Metro Health Clinic.',
        });
      }, 500);
    });
  }

  public static async exportAuditLogJSON(auditEvents: any[]) {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditEvents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `CommunityPath_AuditLog_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }
}
