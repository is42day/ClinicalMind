// ─── Clinical Trials Structured Data ──────────────────────────────────────────
// Domain: Phase III oncology trial "ONCO-301"
// This is the in-memory data store for the POC (read-only).

export const TRIAL_META = {
  trialId: "ONCO-301",
  title: "A Phase III Randomized Controlled Trial of XB-447 vs. Standard of Care in Advanced NSCLC",
  phase: "III",
  indication: "Non-Small Cell Lung Cancer (NSCLC)",
  sponsor: "XenoBio Therapeutics",
  status: "Ongoing",
  plannedEnrollment: 320,
  startDate: "2023-06-01",
  targetCompletionDate: "2026-12-31",
  primaryEndpoint: "Overall Survival (OS) at 24 months",
  secondaryEndpoints: ["Progression-Free Survival", "Overall Response Rate", "QoL by EORTC QLQ-C30"],
  protocolVersion: "v3.1",
  protocolDate: "2024-01-15",
};

export type SiteStatus = "Active" | "On Hold" | "Closed";

export interface Site {
  siteId: string;
  siteName: string;
  country: string;
  principalInvestigator: string;
  status: SiteStatus;
  activatedDate: string;
  enrollmentTarget: number;
  enrolled: number;
  screened: number;
  screenFailures: number;
  withdrawn: number;
  completed: number;
  lastMonitoringVisit: string;
  outstandingQueries: number;
  riskLevel: "Low" | "Medium" | "High";
}

export const SITES: Site[] = [
  {
    siteId: "S001",
    siteName: "Memorial Cancer Center - Boston",
    country: "USA",
    principalInvestigator: "Dr. Sarah Chen",
    status: "Active",
    activatedDate: "2023-06-15",
    enrollmentTarget: 40,
    enrolled: 38,
    screened: 52,
    screenFailures: 14,
    withdrawn: 3,
    completed: 12,
    lastMonitoringVisit: "2026-03-10",
    outstandingQueries: 4,
    riskLevel: "Low",
  },
  {
    siteId: "S002",
    siteName: "Royal Thoracic Institute - London",
    country: "UK",
    principalInvestigator: "Dr. James Okafor",
    status: "Active",
    activatedDate: "2023-07-01",
    enrollmentTarget: 35,
    enrolled: 29,
    screened: 41,
    screenFailures: 12,
    withdrawn: 2,
    completed: 8,
    lastMonitoringVisit: "2026-02-20",
    outstandingQueries: 11,
    riskLevel: "Medium",
  },
  {
    siteId: "S003",
    siteName: "Institut Gustave Roussy - Paris",
    country: "France",
    principalInvestigator: "Dr. Marie Dupont",
    status: "Active",
    activatedDate: "2023-08-10",
    enrollmentTarget: 40,
    enrolled: 33,
    screened: 47,
    screenFailures: 14,
    withdrawn: 1,
    completed: 9,
    lastMonitoringVisit: "2026-03-25",
    outstandingQueries: 6,
    riskLevel: "Low",
  },
  {
    siteId: "S004",
    siteName: "University Hospital Hamburg",
    country: "Germany",
    principalInvestigator: "Dr. Klaus Weber",
    status: "On Hold",
    activatedDate: "2023-09-01",
    enrollmentTarget: 30,
    enrolled: 14,
    screened: 22,
    screenFailures: 8,
    withdrawn: 2,
    completed: 3,
    lastMonitoringVisit: "2025-11-15",
    outstandingQueries: 23,
    riskLevel: "High",
  },
  {
    siteId: "S005",
    siteName: "National Cancer Center - Tokyo",
    country: "Japan",
    principalInvestigator: "Dr. Yuki Tanaka",
    status: "Active",
    activatedDate: "2023-10-01",
    enrollmentTarget: 35,
    enrolled: 31,
    screened: 44,
    screenFailures: 13,
    withdrawn: 0,
    completed: 10,
    lastMonitoringVisit: "2026-04-01",
    outstandingQueries: 2,
    riskLevel: "Low",
  },
  {
    siteId: "S006",
    siteName: "Tata Memorial Hospital - Mumbai",
    country: "India",
    principalInvestigator: "Dr. Priya Sharma",
    status: "Active",
    activatedDate: "2024-01-15",
    enrollmentTarget: 50,
    enrolled: 44,
    screened: 68,
    screenFailures: 24,
    withdrawn: 4,
    completed: 11,
    lastMonitoringVisit: "2026-03-18",
    outstandingQueries: 8,
    riskLevel: "Medium",
  },
  {
    siteId: "S007",
    siteName: "São Paulo Oncology Institute",
    country: "Brazil",
    principalInvestigator: "Dr. Carlos Mendes",
    status: "Active",
    activatedDate: "2024-02-01",
    enrollmentTarget: 40,
    enrolled: 27,
    screened: 39,
    screenFailures: 12,
    withdrawn: 1,
    completed: 5,
    lastMonitoringVisit: "2026-02-28",
    outstandingQueries: 14,
    riskLevel: "Medium",
  },
  {
    siteId: "S008",
    siteName: "Sydney Cancer Trials Unit",
    country: "Australia",
    principalInvestigator: "Dr. Rachel Thompson",
    status: "Active",
    activatedDate: "2024-03-01",
    enrollmentTarget: 30,
    enrolled: 17,
    screened: 25,
    screenFailures: 8,
    withdrawn: 0,
    completed: 3,
    lastMonitoringVisit: "2026-04-05",
    outstandingQueries: 3,
    riskLevel: "Low",
  },
  {
    siteId: "S009",
    siteName: "Toronto General Oncology",
    country: "Canada",
    principalInvestigator: "Dr. Michael Lee",
    status: "Closed",
    activatedDate: "2023-11-01",
    enrollmentTarget: 20,
    enrolled: 20,
    screened: 28,
    screenFailures: 8,
    withdrawn: 1,
    completed: 19,
    lastMonitoringVisit: "2026-01-10",
    outstandingQueries: 0,
    riskLevel: "Low",
  },
];

export type AESeverity = "Mild" | "Moderate" | "Severe" | "Life-threatening" | "Fatal";
export type AERelationship = "Unrelated" | "Unlikely" | "Possible" | "Probable" | "Definite";

export interface AdverseEvent {
  aeId: string;
  subjectId: string;
  siteId: string;
  arm: "XB-447" | "Standard of Care";
  term: string;
  soc: string; // System Organ Class
  severity: AESeverity;
  serious: boolean;
  relationship: AERelationship;
  onsetDate: string;
  resolvedDate: string | null;
  resolved: boolean;
  doseModification: boolean;
  reportedDate: string;
}

export const ADVERSE_EVENTS: AdverseEvent[] = [
  { aeId: "AE001", subjectId: "S001-004", siteId: "S001", arm: "XB-447", term: "Neutropenia", soc: "Blood and lymphatic system disorders", severity: "Severe", serious: true, relationship: "Probable", onsetDate: "2024-03-12", resolvedDate: "2024-03-28", resolved: true, doseModification: true, reportedDate: "2024-03-13" },
  { aeId: "AE002", subjectId: "S001-011", siteId: "S001", arm: "XB-447", term: "Fatigue", soc: "General disorders", severity: "Moderate", serious: false, relationship: "Possible", onsetDate: "2024-05-01", resolvedDate: "2024-06-10", resolved: true, doseModification: false, reportedDate: "2024-05-03" },
  { aeId: "AE003", subjectId: "S002-007", siteId: "S002", arm: "Standard of Care", term: "Nausea", soc: "Gastrointestinal disorders", severity: "Mild", serious: false, relationship: "Probable", onsetDate: "2024-02-14", resolvedDate: "2024-02-21", resolved: true, doseModification: false, reportedDate: "2024-02-14" },
  { aeId: "AE004", subjectId: "S003-002", siteId: "S003", arm: "XB-447", term: "ALT Elevation", soc: "Investigations", severity: "Moderate", serious: false, relationship: "Possible", onsetDate: "2024-07-20", resolvedDate: "2024-08-05", resolved: true, doseModification: true, reportedDate: "2024-07-22" },
  { aeId: "AE005", subjectId: "S006-018", siteId: "S006", arm: "XB-447", term: "Pneumonitis", soc: "Respiratory, thoracic and mediastinal disorders", severity: "Severe", serious: true, relationship: "Probable", onsetDate: "2025-01-10", resolvedDate: null, resolved: false, doseModification: true, reportedDate: "2025-01-11" },
  { aeId: "AE006", subjectId: "S005-009", siteId: "S005", arm: "Standard of Care", term: "Peripheral Neuropathy", soc: "Nervous system disorders", severity: "Moderate", serious: false, relationship: "Definite", onsetDate: "2024-09-05", resolvedDate: "2024-11-20", resolved: true, doseModification: true, reportedDate: "2024-09-06" },
  { aeId: "AE007", subjectId: "S001-022", siteId: "S001", arm: "XB-447", term: "Rash", soc: "Skin and subcutaneous tissue disorders", severity: "Mild", serious: false, relationship: "Probable", onsetDate: "2024-11-03", resolvedDate: "2024-11-17", resolved: true, doseModification: false, reportedDate: "2024-11-04" },
  { aeId: "AE008", subjectId: "S007-005", siteId: "S007", arm: "XB-447", term: "Febrile Neutropenia", soc: "Blood and lymphatic system disorders", severity: "Life-threatening", serious: true, relationship: "Probable", onsetDate: "2025-03-22", resolvedDate: "2025-04-02", resolved: true, doseModification: true, reportedDate: "2025-03-22" },
  { aeId: "AE009", subjectId: "S004-003", siteId: "S004", arm: "Standard of Care", term: "Thrombocytopenia", soc: "Blood and lymphatic system disorders", severity: "Moderate", serious: false, relationship: "Definite", onsetDate: "2024-06-18", resolvedDate: "2024-07-01", resolved: true, doseModification: false, reportedDate: "2024-06-19" },
  { aeId: "AE010", subjectId: "S006-031", siteId: "S006", arm: "XB-447", term: "Interstitial Lung Disease", soc: "Respiratory, thoracic and mediastinal disorders", severity: "Severe", serious: true, relationship: "Definite", onsetDate: "2025-08-14", resolvedDate: null, resolved: false, doseModification: true, reportedDate: "2025-08-15" },
  { aeId: "AE011", subjectId: "S002-019", siteId: "S002", arm: "XB-447", term: "Hypertension", soc: "Cardiac disorders", severity: "Moderate", serious: false, relationship: "Possible", onsetDate: "2025-02-07", resolvedDate: "2025-03-15", resolved: true, doseModification: false, reportedDate: "2025-02-08" },
  { aeId: "AE012", subjectId: "S005-024", siteId: "S005", arm: "Standard of Care", term: "Anemia", soc: "Blood and lymphatic system disorders", severity: "Moderate", serious: false, relationship: "Probable", onsetDate: "2025-05-19", resolvedDate: "2025-06-20", resolved: true, doseModification: false, reportedDate: "2025-05-20" },
  { aeId: "AE013", subjectId: "S003-017", siteId: "S003", arm: "XB-447", term: "Diarrhea", soc: "Gastrointestinal disorders", severity: "Mild", serious: false, relationship: "Probable", onsetDate: "2025-04-11", resolvedDate: "2025-04-18", resolved: true, doseModification: false, reportedDate: "2025-04-12" },
  { aeId: "AE014", subjectId: "S008-006", siteId: "S008", arm: "XB-447", term: "Hepatotoxicity", soc: "Hepatobiliary disorders", severity: "Severe", serious: true, relationship: "Definite", onsetDate: "2025-09-03", resolvedDate: "2025-10-01", resolved: true, doseModification: true, reportedDate: "2025-09-04" },
  { aeId: "AE015", subjectId: "S001-033", siteId: "S001", arm: "Standard of Care", term: "Vomiting", soc: "Gastrointestinal disorders", severity: "Mild", serious: false, relationship: "Probable", onsetDate: "2025-07-22", resolvedDate: "2025-07-25", resolved: true, doseModification: false, reportedDate: "2025-07-22" },
];

export type DeviationCategory = "Eligibility" | "Consent" | "Visit Window" | "Dosing" | "Prohibited Medication" | "Lab/Assessment" | "Data Entry" | "Safety Reporting";

export interface ProtocolDeviation {
  deviationId: string;
  subjectId: string;
  siteId: string;
  category: DeviationCategory;
  description: string;
  discoveryDate: string;
  reportedDate: string;
  impact: "Minor" | "Major" | "Critical";
  causalCorrective: string;
  recurrence: boolean;
  status: "Open" | "Closed" | "Pending CAPA";
}

export const PROTOCOL_DEVIATIONS: ProtocolDeviation[] = [
  { deviationId: "PD001", subjectId: "S004-002", siteId: "S004", category: "Eligibility", description: "Subject enrolled with baseline ECOG PS 3 (excluded per protocol section 5.2 - max PS 2)", discoveryDate: "2024-04-10", reportedDate: "2024-04-12", impact: "Critical", causalCorrective: "Site retrained on eligibility criteria; additional screening checklist implemented", recurrence: false, status: "Closed" },
  { deviationId: "PD002", subjectId: "S007-008", siteId: "S007", category: "Visit Window", description: "Week 12 assessment performed 18 days late (protocol allows ±7 days per section 8.3)", discoveryDate: "2025-01-15", reportedDate: "2025-01-16", impact: "Minor", causalCorrective: "Subject had travel restrictions; visit windows added to site reminder system", recurrence: false, status: "Closed" },
  { deviationId: "PD003", subjectId: "S002-014", siteId: "S002", category: "Prohibited Medication", description: "Subject received concomitant strong CYP3A4 inhibitor (ketoconazole) for 14 days; prohibited per section 6.4", discoveryDate: "2025-03-02", reportedDate: "2025-03-03", impact: "Major", causalCorrective: "CAPA opened; medical monitor notified; subject placed on enhanced safety monitoring", recurrence: false, status: "Pending CAPA" },
  { deviationId: "PD004", subjectId: "S006-021", siteId: "S006", category: "Consent", description: "Re-consent for protocol amendment v3.0 not obtained before amendment-required assessments were performed", discoveryDate: "2025-05-20", reportedDate: "2025-05-21", impact: "Major", causalCorrective: "Retroactive re-consent obtained; SOP for amendment re-consent tracking updated", recurrence: false, status: "Closed" },
  { deviationId: "PD005", subjectId: "S001-007", siteId: "S001", category: "Lab/Assessment", description: "PK sample collected 2 hours outside the specified window (4h post-dose ± 15 min per protocol section 9.2)", discoveryDate: "2024-08-05", reportedDate: "2024-08-06", impact: "Minor", causalCorrective: "Sample flagged for biostatistics review; protocol deviation log updated", recurrence: false, status: "Closed" },
  { deviationId: "PD006", subjectId: "S004-009", siteId: "S004", category: "Dosing", description: "Subject received incorrect dose level (400mg instead of 200mg) for one cycle due to weight-band recording error", discoveryDate: "2025-08-12", reportedDate: "2025-08-12", impact: "Critical", causalCorrective: "Error in dose calculation worksheet; site on hold pending root cause analysis and CRF correction", recurrence: false, status: "Pending CAPA" },
  { deviationId: "PD007", subjectId: "S003-011", siteId: "S003", category: "Safety Reporting", description: "SAE (Grade 3 ALT elevation) reported to sponsor 6 days after awareness; protocol requires ≤24h", discoveryDate: "2025-02-18", reportedDate: "2025-02-18", impact: "Major", causalCorrective: "Site retrained on SAE reporting timelines; 24h escalation pathway clarified", recurrence: true, status: "Pending CAPA" },
  { deviationId: "PD008", subjectId: "S002-022", siteId: "S002", category: "Data Entry", description: "Concomitant medication start date entered incorrectly in EDC (transposed day/month)", discoveryDate: "2025-06-01", reportedDate: "2025-06-01", impact: "Minor", causalCorrective: "EDC query raised; correction pending site response", recurrence: false, status: "Open" },
  { deviationId: "PD009", subjectId: "S007-015", siteId: "S007", category: "Visit Window", description: "End-of-treatment visit performed 11 days late (window is ± 5 days per section 8.5)", discoveryDate: "2025-10-22", reportedDate: "2025-10-23", impact: "Minor", causalCorrective: "Subject hospitalisation caused delay; documented in source; deemed acceptable", recurrence: false, status: "Closed" },
  { deviationId: "PD010", subjectId: "S006-038", siteId: "S006", category: "Eligibility", description: "Baseline CT scan performed 35 days before randomisation (protocol allows ≤28 days per section 5.3)", discoveryDate: "2026-01-08", reportedDate: "2026-01-09", impact: "Major", causalCorrective: "Medical monitor review requested; subject data quarantined pending decision", recurrence: false, status: "Open" },
];

export interface EnrollmentMonth {
  month: string; // YYYY-MM
  newEnrollments: number;
  cumulativeEnrollments: number;
  screenFailures: number;
  withdrawals: number;
}

export const ENROLLMENT_TIMELINE: EnrollmentMonth[] = [
  { month: "2023-06", newEnrollments: 3, cumulativeEnrollments: 3, screenFailures: 1, withdrawals: 0 },
  { month: "2023-07", newEnrollments: 7, cumulativeEnrollments: 10, screenFailures: 3, withdrawals: 0 },
  { month: "2023-08", newEnrollments: 9, cumulativeEnrollments: 19, screenFailures: 4, withdrawals: 0 },
  { month: "2023-09", newEnrollments: 11, cumulativeEnrollments: 30, screenFailures: 5, withdrawals: 1 },
  { month: "2023-10", newEnrollments: 13, cumulativeEnrollments: 43, screenFailures: 6, withdrawals: 1 },
  { month: "2023-11", newEnrollments: 12, cumulativeEnrollments: 55, screenFailures: 4, withdrawals: 0 },
  { month: "2023-12", newEnrollments: 8, cumulativeEnrollments: 63, screenFailures: 3, withdrawals: 1 },
  { month: "2024-01", newEnrollments: 14, cumulativeEnrollments: 77, screenFailures: 7, withdrawals: 0 },
  { month: "2024-02", newEnrollments: 16, cumulativeEnrollments: 93, screenFailures: 8, withdrawals: 2 },
  { month: "2024-03", newEnrollments: 15, cumulativeEnrollments: 108, screenFailures: 6, withdrawals: 1 },
  { month: "2024-04", newEnrollments: 13, cumulativeEnrollments: 121, screenFailures: 5, withdrawals: 0 },
  { month: "2024-05", newEnrollments: 17, cumulativeEnrollments: 138, screenFailures: 9, withdrawals: 2 },
  { month: "2024-06", newEnrollments: 14, cumulativeEnrollments: 152, screenFailures: 6, withdrawals: 1 },
  { month: "2024-07", newEnrollments: 16, cumulativeEnrollments: 168, screenFailures: 7, withdrawals: 0 },
  { month: "2024-08", newEnrollments: 12, cumulativeEnrollments: 180, screenFailures: 5, withdrawals: 1 },
  { month: "2024-09", newEnrollments: 15, cumulativeEnrollments: 195, screenFailures: 6, withdrawals: 2 },
  { month: "2024-10", newEnrollments: 11, cumulativeEnrollments: 206, screenFailures: 4, withdrawals: 0 },
  { month: "2024-11", newEnrollments: 13, cumulativeEnrollments: 219, screenFailures: 5, withdrawals: 1 },
  { month: "2024-12", newEnrollments: 10, cumulativeEnrollments: 229, screenFailures: 4, withdrawals: 1 },
  { month: "2025-01", newEnrollments: 14, cumulativeEnrollments: 243, screenFailures: 6, withdrawals: 0 },
  { month: "2025-02", newEnrollments: 9, cumulativeEnrollments: 252, screenFailures: 3, withdrawals: 2 },
  { month: "2025-03", newEnrollments: 11, cumulativeEnrollments: 263, screenFailures: 5, withdrawals: 1 },
  { month: "2025-04", newEnrollments: 8, cumulativeEnrollments: 271, screenFailures: 3, withdrawals: 0 },
  { month: "2025-05", newEnrollments: 6, cumulativeEnrollments: 277, screenFailures: 2, withdrawals: 1 },
  { month: "2025-06", newEnrollments: 4, cumulativeEnrollments: 281, screenFailures: 2, withdrawals: 0 },
  { month: "2025-07", newEnrollments: 3, cumulativeEnrollments: 284, screenFailures: 1, withdrawals: 1 },
  { month: "2025-08", newEnrollments: 5, cumulativeEnrollments: 289, screenFailures: 2, withdrawals: 0 },
  { month: "2025-09", newEnrollments: 4, cumulativeEnrollments: 293, screenFailures: 1, withdrawals: 0 },
];

// Derived helpers ─────────────────────────────────────────────────────────────

export function getTotalEnrolled(): number {
  return SITES.reduce((sum, s) => sum + s.enrolled, 0);
}

export function getTotalScreened(): number {
  return SITES.reduce((sum, s) => sum + s.screened, 0);
}

export function getScreenFailureRate(): number {
  const screened = getTotalScreened();
  const failures = SITES.reduce((sum, s) => sum + s.screenFailures, 0);
  return screened > 0 ? Math.round((failures / screened) * 1000) / 10 : 0;
}

export function getEnrollmentGap(): number {
  return TRIAL_META.plannedEnrollment - getTotalEnrolled();
}

export function getSerousAECount(): number {
  return ADVERSE_EVENTS.filter((ae) => ae.serious).length;
}

export function getOpenDeviations(): ProtocolDeviation[] {
  return PROTOCOL_DEVIATIONS.filter((d) => d.status === "Open" || d.status === "Pending CAPA");
}

export function getSiteById(id: string): Site | undefined {
  return SITES.find((s) => s.siteId === id);
}

export function getAEsBySite(siteId: string): AdverseEvent[] {
  return ADVERSE_EVENTS.filter((ae) => ae.siteId === siteId);
}

export function getDeviationsBySite(siteId: string): ProtocolDeviation[] {
  return PROTOCOL_DEVIATIONS.filter((d) => d.siteId === siteId);
}

export function getRecentEnrollmentRate(months = 3): number {
  const recent = ENROLLMENT_TIMELINE.slice(-months);
  const total = recent.reduce((sum, m) => sum + m.newEnrollments, 0);
  return Math.round((total / months) * 10) / 10;
}
