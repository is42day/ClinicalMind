// ─── Data Agent ────────────────────────────────────────────────────────────────
// Queries structured clinical data tables based on the router's decision.
// Returns findings as structured text + a list of cited data sources.

import {
  SITES,
  ADVERSE_EVENTS,
  PROTOCOL_DEVIATIONS,
  ENROLLMENT_TIMELINE,
  TRIAL_META,
  getTotalEnrolled,
  getTotalScreened,
  getScreenFailureRate,
  getEnrollmentGap,
  getSerousAECount,
  getOpenDeviations,
  getRecentEnrollmentRate,
  getSiteById,
} from "../clinical-data";
import type { DataSource, IntentCategory } from "../agent-types";

export interface DataAgentResult {
  findings: string;
  sources: DataSource[];
}

export function dataAgent(
  question: string,
  intent: IntentCategory,
  tables: string[]
): DataAgentResult {
  const q = question.toLowerCase();

  // ── Enrollment ──────────────────────────────────────────────────────────────
  if (intent === "enrollment") {
    const total = getTotalEnrolled();
    const screened = getTotalScreened();
    const sfRate = getScreenFailureRate();
    const gap = getEnrollmentGap();
    const recent3mo = getRecentEnrollmentRate(3);
    const recent6mo = getRecentEnrollmentRate(6);
    const latest = ENROLLMENT_TIMELINE[ENROLLMENT_TIMELINE.length - 1];

    const projectedMonthsToComplete =
      recent3mo > 0 ? Math.ceil(gap / recent3mo) : null;

    const findings = [
      `Trial: ${TRIAL_META.trialId} (${TRIAL_META.title})`,
      `Target enrollment: ${TRIAL_META.plannedEnrollment} subjects`,
      `Currently enrolled: ${total} subjects (${Math.round((total / TRIAL_META.plannedEnrollment) * 100)}% of target)`,
      `Total screened: ${screened}; Screen failure rate: ${sfRate}%`,
      `Enrollment gap remaining: ${gap} subjects`,
      `Recent enrollment rate (last 3 months): ${recent3mo} subjects/month`,
      `Recent enrollment rate (last 6 months): ${recent6mo} subjects/month`,
      `Last recorded month (${latest.month}): ${latest.newEnrollments} new enrollments`,
      projectedMonthsToComplete
        ? `Projected months to complete enrollment at current 3-month rate: ~${projectedMonthsToComplete} months`
        : `Enrollment rate too low to project completion`,
    ].join("\n");

    return {
      findings,
      sources: [
        {
          type: "structured",
          table: "ENROLLMENT_TIMELINE",
          rowIds: ENROLLMENT_TIMELINE.slice(-3).map((m) => m.month),
          fields: ["month", "newEnrollments", "cumulativeEnrollments", "screenFailures"],
        },
        {
          type: "structured",
          table: "TRIAL_META",
          fields: ["plannedEnrollment", "trialId", "status"],
        },
        {
          type: "structured",
          table: "SITES",
          rowIds: SITES.map((s) => s.siteId),
          fields: ["enrolled", "screened", "screenFailures"],
        },
      ],
    };
  }

  // ── Site Performance ────────────────────────────────────────────────────────
  if (intent === "site-performance") {
    // Check if question asks about a specific site
    const siteMatch = q.match(/s0*(\d+)/);
    if (siteMatch) {
      const siteId = `S${siteMatch[1].padStart(3, "0")}`;
      const site = getSiteById(siteId);
      if (site) {
        const siteAEs = ADVERSE_EVENTS.filter((ae) => ae.siteId === siteId);
        const siteDevs = PROTOCOL_DEVIATIONS.filter((d) => d.siteId === siteId);
        const sfRate =
          site.screened > 0
            ? Math.round((site.screenFailures / site.screened) * 1000) / 10
            : 0;
        const enrollRate =
          site.enrollmentTarget > 0
            ? Math.round((site.enrolled / site.enrollmentTarget) * 100)
            : 0;

        const findings = [
          `Site ${site.siteId}: ${site.siteName} (${site.country})`,
          `PI: ${site.principalInvestigator} | Status: ${site.status} | Risk: ${site.riskLevel}`,
          `Enrolled: ${site.enrolled}/${site.enrollmentTarget} (${enrollRate}% of target)`,
          `Screened: ${site.screened} | Screen failures: ${site.screenFailures} (${sfRate}%)`,
          `Withdrawals: ${site.withdrawn} | Completed: ${site.completed}`,
          `Outstanding EDC queries: ${site.outstandingQueries}`,
          `Last monitoring visit: ${site.lastMonitoringVisit}`,
          `Adverse events recorded: ${siteAEs.length} (${siteAEs.filter((ae) => ae.serious).length} SAEs)`,
          `Protocol deviations: ${siteDevs.length} (${siteDevs.filter((d) => d.impact === "Critical").length} critical)`,
        ].join("\n");

        return {
          findings,
          sources: [
            {
              type: "structured",
              table: "SITES",
              rowIds: [siteId],
              fields: Object.keys(site) as string[],
            },
          ],
        };
      }
    }

    // General site summary / ranking
    const activeSites = SITES.filter((s) => s.status === "Active");
    const highRisk = SITES.filter((s) => s.riskLevel === "High");
    const onHold = SITES.filter((s) => s.status === "On Hold");
    const sorted = [...SITES].sort((a, b) => b.enrolled - a.enrolled);

    const findings = [
      `Total sites: ${SITES.length} (${activeSites.length} active, ${onHold.length} on hold, ${SITES.filter((s) => s.status === "Closed").length} closed)`,
      `High-risk sites: ${highRisk.map((s) => `${s.siteId} – ${s.siteName}`).join(", ") || "None"}`,
      `Top 3 enrolling sites:`,
      ...sorted.slice(0, 3).map(
        (s, i) =>
          `  ${i + 1}. ${s.siteId} – ${s.siteName}: ${s.enrolled}/${s.enrollmentTarget} subjects`
      ),
      `Sites with most outstanding queries: ${[...SITES]
        .sort((a, b) => b.outstandingQueries - a.outstandingQueries)
        .slice(0, 3)
        .map((s) => `${s.siteId} (${s.outstandingQueries})`)
        .join(", ")}`,
      `Sites on hold: ${onHold.map((s) => `${s.siteId} – ${s.siteName}`).join(", ") || "None"}`,
    ].join("\n");

    return {
      findings,
      sources: [
        {
          type: "structured",
          table: "SITES",
          rowIds: SITES.map((s) => s.siteId),
          fields: ["siteId", "siteName", "status", "enrolled", "enrollmentTarget", "riskLevel", "outstandingQueries"],
        },
      ],
    };
  }

  // ── Adverse Events ──────────────────────────────────────────────────────────
  if (intent === "adverse-events") {
    const saes = ADVERSE_EVENTS.filter((ae) => ae.serious);
    const byArm = {
      xb447: ADVERSE_EVENTS.filter((ae) => ae.arm === "XB-447"),
      soc: ADVERSE_EVENTS.filter((ae) => ae.arm === "Standard of Care"),
    };
    const unresolved = ADVERSE_EVENTS.filter((ae) => !ae.resolved);
    const doseModifications = ADVERSE_EVENTS.filter((ae) => ae.doseModification);

    // Group by SOC
    const socGroups: Record<string, number> = {};
    for (const ae of ADVERSE_EVENTS) {
      socGroups[ae.soc] = (socGroups[ae.soc] ?? 0) + 1;
    }
    const topSOCs = Object.entries(socGroups)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // ILD/pneumonitis specifically (DSMB concern)
    const ildEvents = ADVERSE_EVENTS.filter(
      (ae) =>
        ae.arm === "XB-447" &&
        (ae.term.toLowerCase().includes("pneumonitis") ||
          ae.term.toLowerCase().includes("interstitial lung"))
    );
    const xb447Enrolled = SITES.reduce((s, site) => s + site.enrolled, 0); // simplified
    const ildRate =
      xb447Enrolled > 0
        ? Math.round((ildEvents.length / (xb447Enrolled / 2)) * 1000) / 10
        : 0; // rough approximation for 1:1 randomisation

    const findings = [
      `Total AEs: ${ADVERSE_EVENTS.length}`,
      `Serious AEs (SAEs): ${saes.length}`,
      `XB-447 arm AEs: ${byArm.xb447.length} (${byArm.xb447.filter((ae) => ae.serious).length} SAEs)`,
      `Standard of Care arm AEs: ${byArm.soc.length} (${byArm.soc.filter((ae) => ae.serious).length} SAEs)`,
      `Unresolved AEs: ${unresolved.length} (${unresolved.map((ae) => ae.term).join(", ")})`,
      `AEs requiring dose modification: ${doseModifications.length}`,
      `Top 3 System Organ Classes: ${topSOCs.map(([soc, n]) => `${soc} (n=${n})`).join("; ")}`,
      `ILD/Pneumonitis events (XB-447): ${ildEvents.length} — estimated rate ~${ildRate}% (DSMB threshold: 10%)`,
      `SAE detail:`,
      ...saes.map(
        (ae) =>
          `  ${ae.aeId}: ${ae.term} | ${ae.severity} | ${ae.arm} | Site ${ae.siteId} | Resolved: ${ae.resolved ? "Yes" : "No"}`
      ),
    ].join("\n");

    return {
      findings,
      sources: [
        {
          type: "structured",
          table: "ADVERSE_EVENTS",
          rowIds: saes.map((ae) => ae.aeId),
          fields: ["aeId", "term", "severity", "serious", "arm", "siteId", "resolved", "relationship"],
        },
      ],
    };
  }

  // ── Protocol Deviations ─────────────────────────────────────────────────────
  if (intent === "protocol-deviations") {
    const open = getOpenDeviations();
    const critical = PROTOCOL_DEVIATIONS.filter((d) => d.impact === "Critical");
    const major = PROTOCOL_DEVIATIONS.filter((d) => d.impact === "Major");
    const recurring = PROTOCOL_DEVIATIONS.filter((d) => d.recurrence);
    const bySite: Record<string, number> = {};
    for (const d of PROTOCOL_DEVIATIONS) {
      bySite[d.siteId] = (bySite[d.siteId] ?? 0) + 1;
    }
    const topSites = Object.entries(bySite)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const findings = [
      `Total protocol deviations: ${PROTOCOL_DEVIATIONS.length}`,
      `Open/Pending CAPA: ${open.length}`,
      `Critical: ${critical.length}`,
      `Major: ${major.length}`,
      `Minor: ${PROTOCOL_DEVIATIONS.filter((d) => d.impact === "Minor").length}`,
      `Recurring deviations: ${recurring.length}`,
      `Sites with most deviations: ${topSites.map(([sid, n]) => {
        const site = getSiteById(sid);
        return `${sid} – ${site?.siteName ?? "Unknown"} (n=${n})`;
      }).join(", ")}`,
      `Open/CAPA items:`,
      ...open.map(
        (d) =>
          `  ${d.deviationId}: ${d.category} | ${d.impact} | Site ${d.siteId} | ${d.status} — ${d.description.slice(0, 80)}…`
      ),
    ].join("\n");

    return {
      findings,
      sources: [
        {
          type: "structured",
          table: "PROTOCOL_DEVIATIONS",
          rowIds: PROTOCOL_DEVIATIONS.map((d) => d.deviationId),
          fields: ["deviationId", "category", "impact", "siteId", "status", "description"],
        },
      ],
    };
  }

  // ── Safety Monitoring / DSMB ────────────────────────────────────────────────
  if (intent === "safety-monitoring") {
    const saes = ADVERSE_EVENTS.filter((ae) => ae.serious);
    const ildPneumo = ADVERSE_EVENTS.filter(
      (ae) =>
        ae.arm === "XB-447" &&
        (ae.term.toLowerCase().includes("pneumonitis") ||
          ae.term.toLowerCase().includes("interstitial"))
    );
    const fatal = ADVERSE_EVENTS.filter((ae) => ae.severity === "Fatal");
    const lifeThreatening = ADVERSE_EVENTS.filter(
      (ae) => ae.severity === "Life-threatening"
    );

    const findings = [
      `DSMB-relevant safety summary:`,
      `Total SAEs: ${saes.length}`,
      `Fatal events: ${fatal.length}`,
      `Life-threatening events: ${lifeThreatening.length}`,
      `ILD/Pneumonitis (XB-447): ${ildPneumo.length} events (DSMB stopping threshold: >10% of XB-447 subjects)`,
      ...ildPneumo.map(
        (ae) =>
          `  ${ae.aeId}: ${ae.term} | ${ae.severity} | Site ${ae.siteId} | Resolved: ${ae.resolved ? "Yes" : "No"}`
      ),
      `Next interim analysis: After 240 subjects complete 6 months follow-up (per DSMB Charter §4.1)`,
      `Current enrollment: ${getTotalEnrolled()} subjects enrolled`,
    ].join("\n");

    return {
      findings,
      sources: [
        {
          type: "structured",
          table: "ADVERSE_EVENTS",
          rowIds: [...saes, ...ildPneumo].map((ae) => ae.aeId),
          fields: ["aeId", "term", "severity", "serious", "arm", "resolved"],
        },
      ],
    };
  }

  // ── General / Regulatory (data part) ───────────────────────────────────────
  const findings = [
    `Trial overview: ${TRIAL_META.trialId} — ${TRIAL_META.title}`,
    `Phase: ${TRIAL_META.phase} | Indication: ${TRIAL_META.indication} | Status: ${TRIAL_META.status}`,
    `Sponsor: ${TRIAL_META.sponsor}`,
    `Planned enrollment: ${TRIAL_META.plannedEnrollment} | Currently enrolled: ${getTotalEnrolled()}`,
    `Total sites: ${SITES.length}`,
    `Primary endpoint: ${TRIAL_META.primaryEndpoint}`,
  ].join("\n");

  return {
    findings,
    sources: [
      {
        type: "structured",
        table: "TRIAL_META",
        fields: ["trialId", "title", "phase", "status", "plannedEnrollment"],
      },
    ],
  };
}
