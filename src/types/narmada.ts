export type TabId = 'dashboard' | 'drains' | 'report' | 'assistant';

export type UserRole = 'user' | 'admin';

export type AppPageMode = 'main' | 'settings';

export type RiskLevel = 'High Untreated Risk' | 'Moderate' | 'Monitored';

export type IssueType =
  | 'Untreated Drain Discharge'
  | 'Floating Waste'
  | 'Sewer Overflow'
  | 'Chemical / Oil Sheen'
  | 'Bank Dumping';

export type SeverityLevel = 'Critical' | 'High' | 'Moderate' | 'Low';

export type ScanSeverity = 'High' | 'Medium' | 'Low';

export interface WasteScanResult {
  source: 'gemini-vision' | 'demo-fallback';
  modelLabel: string;
  isPolluted: boolean;
  wasteType: string;
  severity: ScanSeverity;
  confidencePct: number;
  visualCues: string;
  recommendedAction: string;
  escalationNote: string;
  rejectionReason?: string;
  analyzedAt: string;
}

export interface PhotoEvidence {
  fileName: string;
  thumbnailDataUrl: string;
  ghatTag: string;
  capturedAt: string;
  dimensions: string;
  sizeLabel: string;
}

export interface GhatStretch {
  id: string;
  name: string;
  shortName: string;
  riverKm: string;
  baseScore: number;
  doMgL: number;
  bodMgL: number;
  ph: number;
  turbidityNtu: number;
  riskLevel: RiskLevel;
  sewerCoveragePct: number;
  primaryPressure: string;
  lastSampled: string;
}

export interface ComputedGhatStretch extends GhatStretch {
  liveScore: number;
  liveDoMgL: number;
  liveBodMgL: number;
  liveTurbidityNtu: number;
  activeReportCount: number;
  scoreDelta: number;
  effectiveRisk: RiskLevel;
}

export interface DrainSource {
  id: string;
  name: string;
  zoneId: string;
  zoneName: string;
  wardArea: string;
  flowMld: number;
  sewerConnection: 'Unconnected' | 'Partial Interceptor' | 'Diverted to STP';
  stpTarget: string;
  riskLevel: RiskLevel;
  primaryContaminant: string;
  codMgL: number;
  mitigationNote: string;
  lastInspected: string;
}

export interface CitizenReport {
  id: string;
  userId?: string;
  zoneId: string;
  zoneName: string;
  issueType: IssueType;
  severity: SeverityLevel;
  reporter: string;
  reporterEmail?: string;
  notes: string;
  timestamp: string;
  createdAtMs?: number;
  status: 'Active' | 'Verified' | 'Resolved';
  seenByAdmin?: boolean;
  seenAt?: string;
  adminNote?: string;
  evidence?: PhotoEvidence;
  wasteScan?: WasteScanResult;
}

export interface UserNotification {
  id: string;
  recipientUid?: string;
  recipientEmail?: string;
  reportId: string;
  zoneName: string;
  issueType: string;
  titleEn: string;
  titleHi: string;
  messageEn: string;
  messageHi: string;
  timestamp: string;
  createdAtMs?: number;
  read: boolean;
  kind: 'seen' | 'verified' | 'resolved';
}

export interface ConservationAnswer {
  id: string;
  question: string;
  category: 'Water Science' | 'Sewer & Drains' | 'Citizen Protocol' | 'Jabalpur Basin';
  summary: string;
  keyPoints: string[];
  actionStep: string;
  relatedTab?: TabId;
  relatedActionLabel?: string;
}
