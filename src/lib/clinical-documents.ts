// ─── Clinical Trials Document Corpus ─────────────────────────────────────────
// Simulated document chunks from protocol, SOPs, and regulatory guidance.
// Each chunk has an id, source, section reference, and plain-text content.

export interface DocumentChunk {
  chunkId: string;
  source: "Protocol" | "SOP" | "FDA Guidance" | "ICH-GCP" | "DSMB Charter";
  title: string;
  section: string;
  content: string;
  keywords: string[];
}

export const DOCUMENT_CORPUS: DocumentChunk[] = [
  // ── Protocol sections ──────────────────────────────────────────────────────
  {
    chunkId: "DOC-P-001",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "5.2 – Inclusion/Exclusion Criteria",
    content:
      "Eligible subjects must have histologically confirmed advanced or metastatic NSCLC (stage IIIB/IV), ECOG Performance Status 0–2, measurable disease per RECIST v1.1, adequate organ function (ANC ≥ 1.5×10⁹/L, platelets ≥ 100×10⁹/L, hemoglobin ≥ 9 g/dL, creatinine ≤ 1.5× ULN, ALT/AST ≤ 2.5× ULN). Key exclusion criteria: prior treatment with XB-447 or investigational KRAS inhibitor, active uncontrolled infection, known ILD or pulmonary fibrosis, ECOG PS ≥ 3.",
    keywords: ["eligibility", "inclusion", "exclusion", "ECOG", "NSCLC", "criteria", "enroll"],
  },
  {
    chunkId: "DOC-P-002",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "5.3 – Baseline Assessments",
    content:
      "All baseline assessments must be completed within 28 days prior to randomisation, with the exception of bone marrow biopsy (≤42 days) and archival tissue (no time limit). CT or MRI scans of chest, abdomen, and pelvis are required. ECG must be performed within 7 days of first dose.",
    keywords: ["baseline", "CT scan", "MRI", "randomisation", "window", "assessment", "28 days"],
  },
  {
    chunkId: "DOC-P-003",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "6.2 – Dosing and Administration",
    content:
      "XB-447 is administered orally at 200 mg twice daily (BID) on a continuous 28-day cycle. Dose reductions are permitted to 150 mg BID (Level -1) and 100 mg BID (Level -2). No more than two dose reductions are allowed. Dose interruptions of >28 consecutive days require sponsor medical monitor approval for continuation. Standard of care arm follows institutional guidelines for first-line platinum-doublet chemotherapy.",
    keywords: ["dose", "dosing", "200mg", "BID", "dose reduction", "cycle", "administration"],
  },
  {
    chunkId: "DOC-P-004",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "6.4 – Prohibited Medications",
    content:
      "The following are prohibited during study treatment: strong CYP3A4 inhibitors (e.g., ketoconazole, itraconazole, clarithromycin), strong CYP3A4 inducers (e.g., rifampicin, carbamazepine, St. John's Wort), P-glycoprotein inhibitors, and other KRAS-targeted agents. Moderate CYP3A4 inhibitors should be avoided where possible; if unavoidable, dose modification per Section 6.2 is required and medical monitor must be notified within 48 hours.",
    keywords: ["prohibited", "CYP3A4", "ketoconazole", "drug interaction", "concomitant medication"],
  },
  {
    chunkId: "DOC-P-005",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "7.1 – Adverse Event Definitions",
    content:
      "An Adverse Event (AE) is any untoward medical occurrence in a subject administered a study treatment. A Serious Adverse Event (SAE) meets one or more of: fatal, life-threatening, requires hospitalisation or prolongation of existing hospitalisation, results in persistent or significant disability, congenital anomaly, or is otherwise medically significant. AE severity is graded per NCI CTCAE v5.0. Relatedness is assessed by the investigator as: Unrelated, Unlikely, Possible, Probable, or Definite.",
    keywords: ["adverse event", "SAE", "serious", "CTCAE", "severity", "relatedness", "grade"],
  },
  {
    chunkId: "DOC-P-006",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "7.3 – SAE Reporting Timelines",
    content:
      "All SAEs must be reported to the sponsor within 24 hours of the investigator's first awareness, regardless of relationship to study drug. Fatal and life-threatening SAEs must also be reported to regulatory authorities within 7 days (expedited) or 15 days (full report). Sites must submit the completed SAE form with all available information; follow-up reports are required if information is incomplete at initial report. Failure to report within timelines constitutes a protocol deviation.",
    keywords: ["SAE reporting", "24 hours", "reporting timeline", "fatal", "regulatory", "SUSAR"],
  },
  {
    chunkId: "DOC-P-007",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "8.3 – Visit Schedule and Windows",
    content:
      "Scheduled visits must occur within the specified windows: Cycle 1 Day 1 (± 0 days), End of Cycle assessments (± 3 days for Cycles 1–4, ± 7 days for Cycles 5+). Week 12 tumour assessment (± 7 days). End-of-Treatment visit (± 5 days). Follow-up visits (± 7 days). Deviations outside these windows must be documented as protocol deviations and assessed for impact on data quality.",
    keywords: ["visit window", "schedule", "cycle", "assessment timing", "deviation", "week 12"],
  },
  {
    chunkId: "DOC-P-008",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "9.2 – Pharmacokinetic Sampling",
    content:
      "PK samples are collected at Cycle 1 Day 1 and Cycle 2 Day 1. Time points: pre-dose (within 30 min before dose), 1h, 2h, 4h (±15 min), 6h, and 8h post-dose. Samples collected outside the ±15 min window at the 4h time point must be flagged as a deviation. Actual sample collection times must be recorded in the EDC to the nearest minute.",
    keywords: ["PK", "pharmacokinetic", "sample", "4h", "collection time", "window", "EDC"],
  },
  {
    chunkId: "DOC-P-009",
    source: "Protocol",
    title: "ONCO-301 Protocol v3.1",
    section: "10.1 – Protocol Deviation Reporting",
    content:
      "Protocol deviations are categorised as Minor (no significant impact on subject safety or data integrity), Major (potential impact on safety or data quality, or violation of GCP principles), or Critical (significant risk to subject safety or data integrity, or systematic non-compliance). All deviations must be documented in the deviation log within 5 business days of discovery. Critical deviations require immediate sponsor notification and may trigger a site audit.",
    keywords: ["protocol deviation", "minor", "major", "critical", "reporting", "CAPA", "non-compliance"],
  },
  // ── SOP sections ───────────────────────────────────────────────────────────
  {
    chunkId: "DOC-S-001",
    source: "SOP",
    title: "SOP-CT-014: Site Risk Assessment and Monitoring",
    section: "4.2 – Risk Tiering Criteria",
    content:
      "Sites are classified as Low, Medium, or High risk based on: number of open critical/major deviations (0 = Low, 1–2 = Medium, ≥3 or any Critical = High), outstanding EDC query age (all <30 days = Low, any 30–60 days = Medium, any >60 days = High), monitoring visit frequency compliance, and SAE reporting compliance rate. High-risk sites require enhanced monitoring (visit every 6 weeks) and a formal risk mitigation plan submitted to the Clinical Operations Lead within 10 business days.",
    keywords: ["risk", "site risk", "monitoring", "high risk", "tiering", "mitigation", "SDV"],
  },
  {
    chunkId: "DOC-S-002",
    source: "SOP",
    title: "SOP-CT-022: Informed Consent Procedures",
    section: "3.1 – Re-Consent for Protocol Amendments",
    content:
      "When a protocol amendment introduces new risks, new procedures, or changes to subject participation, re-consent must be obtained from all active subjects before amendment-required procedures are performed. The site must maintain a re-consent tracking log. Subjects who cannot be re-consented within 30 days of IRB approval of the amendment must be discussed with the medical monitor regarding continued participation.",
    keywords: ["informed consent", "re-consent", "amendment", "IRB", "re-consent tracking"],
  },
  {
    chunkId: "DOC-S-003",
    source: "SOP",
    title: "SOP-CT-031: EDC Data Entry and Query Management",
    section: "5.4 – Query Resolution Timelines",
    content:
      "EDC queries must be resolved by the site within 14 business days of issuance. Queries open for >30 days are escalated to the site monitor; queries open for >60 days are escalated to the Clinical Operations Lead and flagged in the site risk assessment. Sites with query resolution rates below 80% within 30 days are subject to a data management review visit.",
    keywords: ["EDC", "query", "data entry", "resolution", "30 days", "escalation", "data management"],
  },
  {
    chunkId: "DOC-S-004",
    source: "SOP",
    title: "SOP-CT-008: Site Activation and Qualification",
    section: "6.1 – Site Activation Criteria",
    content:
      "A site may be placed on hold or closed if: regulatory authority requires suspension, a critical GCP inspection finding is identified, two or more critical protocol deviations occur within any 6-month period, or the PI is no longer available and no qualified sub-investigator can cover. Site hold triggers immediate notification to the sponsor's head of clinical operations and a formal root cause analysis within 15 business days.",
    keywords: ["site hold", "site closure", "site activation", "GCP", "critical deviation", "PI"],
  },
  // ── FDA Guidance ───────────────────────────────────────────────────────────
  {
    chunkId: "DOC-F-001",
    source: "FDA Guidance",
    title: "FDA Guidance: Adaptive Designs for Clinical Trials (2019)",
    section: "Section IV – Maintaining Trial Integrity",
    content:
      "Adaptive designs must pre-specify all adaptations in the protocol and statistical analysis plan. Unplanned adaptations based on interim data compromise Type I error control and may be considered a material protocol deviation. The FDA expects sponsors to demonstrate that the adaptation rules are free from operational bias and that blinding has been maintained where required.",
    keywords: ["adaptive design", "interim analysis", "protocol amendment", "Type I error", "blinding"],
  },
  {
    chunkId: "DOC-F-002",
    source: "FDA Guidance",
    title: "FDA Guidance: IND Safety Reporting (2012)",
    section: "Section III – Expedited Safety Reporting",
    content:
      "Sponsors must report SUSARs (Suspected Unexpected Serious Adverse Reactions) to the FDA within 7 calendar days for fatal/life-threatening events and within 15 calendar days for all other serious unexpected adverse reactions. Annual IND safety reports must summarise all SAEs, including those assessed as unrelated to study drug. Failure to submit timely reports may result in clinical hold.",
    keywords: ["SUSAR", "IND safety", "expedited reporting", "7 days", "15 days", "clinical hold", "FDA"],
  },
  // ── ICH-GCP ────────────────────────────────────────────────────────────────
  {
    chunkId: "DOC-G-001",
    source: "ICH-GCP",
    title: "ICH E6(R2) Good Clinical Practice",
    section: "4.1 – Investigator's Qualifications and Agreements",
    content:
      "The investigator should be qualified by education, training, and experience to assume responsibility for the proper conduct of the trial, should meet all qualifications specified by applicable regulatory requirements, and should provide evidence of such qualifications through up-to-date CV and any other relevant documentation requested by the sponsor, the IRB/IEC, and/or regulatory authorities.",
    keywords: ["investigator", "qualifications", "GCP", "PI", "training", "CV"],
  },
  {
    chunkId: "DOC-G-002",
    source: "ICH-GCP",
    title: "ICH E6(R2) Good Clinical Practice",
    section: "5.18 – Monitoring",
    content:
      "The sponsor should ensure that the trials are adequately monitored. The sponsor should determine the appropriate extent and nature of monitoring. Risk-based monitoring (RBM) is acceptable where the sponsor implements a risk management system that identifies, assesses, and mitigates risks to subject safety and data integrity. The monitoring plan should describe the monitoring strategy, responsibilities, and methods for monitoring, including centralised monitoring activities.",
    keywords: ["monitoring", "risk-based monitoring", "RBM", "sponsor", "data integrity", "monitoring plan"],
  },
  {
    chunkId: "DOC-G-003",
    source: "ICH-GCP",
    title: "ICH E6(R2) Good Clinical Practice",
    section: "4.8 – Informed Consent of Trial Subjects",
    content:
      "Before a subject's participation in the trial, the written informed consent form and any other written information to be provided to subjects should be approved by the IRB/IEC. The written informed consent form should be signed and personally dated by the subject and the investigator, or the investigator's designee. Subjects must have adequate time and opportunity to ask questions about the trial prior to signing.",
    keywords: ["informed consent", "ICF", "IRB", "signed", "GCP", "subject rights"],
  },
  // ── DSMB Charter ──────────────────────────────────────────────────────────
  {
    chunkId: "DOC-D-001",
    source: "DSMB Charter",
    title: "ONCO-301 DSMB Charter v2.0",
    section: "6.2 – Safety Stopping Rules",
    content:
      "The DSMB will recommend trial suspension if: (a) the incidence of treatment-related Grade ≥3 ILD/pneumonitis in the XB-447 arm exceeds 10% at any interim review, (b) there is a statistically significant excess of fatal SAEs in the XB-447 arm compared to standard of care (O'Brien-Fleming boundary, α=0.005), or (c) the DSMB determines that continuation is not in subjects' best interests based on the totality of safety data. The sponsor's medical monitor must be notified within 24 hours of any DSMB recommendation.",
    keywords: ["DSMB", "stopping rules", "ILD", "pneumonitis", "safety", "interim", "suspension"],
  },
  {
    chunkId: "DOC-D-002",
    source: "DSMB Charter",
    title: "ONCO-301 DSMB Charter v2.0",
    section: "4.1 – Interim Analysis Schedule",
    content:
      "Formal interim analyses will be conducted after 80 (25%), 160 (50%), and 240 (75%) subjects have completed at least 6 months of follow-up. The primary safety review includes SAE rates, treatment-related serious AEs by SOC, and AE-related discontinuations. Efficacy data (OS and PFS) will be reviewed at the 50% and 75% interim analyses only.",
    keywords: ["interim analysis", "DSMB", "80 subjects", "160 subjects", "safety review", "OS", "PFS"],
  },
];

// ── Search helper ─────────────────────────────────────────────────────────────

export function searchDocuments(query: string, topK = 4): DocumentChunk[] {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  const scored = DOCUMENT_CORPUS.map((chunk) => {
    const haystack = (
      chunk.content +
      " " +
      chunk.section +
      " " +
      chunk.keywords.join(" ")
    ).toLowerCase();
    const score = terms.reduce((acc, term) => {
      // Count occurrences for relevance
      const regex = new RegExp(term, "g");
      const matches = haystack.match(regex);
      return acc + (matches ? matches.length : 0);
    }, 0);
    return { chunk, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);
}
