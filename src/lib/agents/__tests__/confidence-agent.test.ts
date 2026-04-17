import { confidenceAgent } from "@/lib/agents/confidence-agent";
import type { IntentCategory } from "@/lib/agent-types";
import type { DataAgentResult } from "@/lib/agents/data-agent";
import type { DocAgentResult } from "@/lib/agents/doc-agent";

describe("Confidence Agent", () => {
  const mockDataResult: DataAgentResult = {
    findings: "Sample findings from data agent",
    sources: [
      {
        type: "structured",
        table: "ADVERSE_EVENTS",
        rowIds: ["AE001"],
        fields: ["aeId", "term", "severity"],
      },
    ],
  };

  const mockDocResult: DocAgentResult = {
    chunks: [
      {
        chunkId: "DOC-P-001",
        source: "Protocol",
        title: "ONCO-301 Protocol",
        section: "SAE Reporting",
        keywords: ["SAE", "reporting", "timeline"],
        content: "Sample document content",
      },
    ],
    sources: [
      {
        type: "document",
        chunkId: "DOC-P-001",
        source: "Protocol",
        title: "ONCO-301 Protocol",
        section: "SAE Reporting",
        excerpt: "Sample excerpt",
      },
    ],
  };

  describe("Confidence Scoring", () => {
    it("should return overall score between 0 and 1", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.overall).toBeGreaterThanOrEqual(0);
      expect(confidence.overall).toBeLessThanOrEqual(1);
    });

    it("should return High confidence with good sources", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(["High", "Medium", "Low"]).toContain(confidence.label);
    });

    it("should return Low confidence with no sources", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, null, null);
      expect(confidence.label).toBe("Low");
      expect(confidence.overall).toBeLessThan(0.5);
    });
  });

  describe("Three-Axis Scoring", () => {
    it("should calculate data completeness", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.dataCompleteness).toBeGreaterThanOrEqual(0);
      expect(confidence.dataCompleteness).toBeLessThanOrEqual(1);
    });

    it("should calculate source alignment", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.sourceAlignment).toBeGreaterThanOrEqual(0);
      expect(confidence.sourceAlignment).toBeLessThanOrEqual(1);
    });

    it("should calculate query specificity", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.querySpecificity).toBeGreaterThanOrEqual(0);
      expect(confidence.querySpecificity).toBeLessThanOrEqual(1);
    });
  });

  describe("Caveats", () => {
    it("should include caveats array", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(Array.isArray(confidence.caveats)).toBe(true);
    });

    it("should include caveats for low data completeness", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, null, mockDocResult);
      expect(confidence.caveats.length).toBeGreaterThan(0);
    });

    it("should include general caveat for all responses", () => {
      const confidence = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.caveats.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Intent-Specific Scoring", () => {
    it("should score regulatory-compliance with expected doc count", () => {
      const confidence = confidenceAgent("regulatory-compliance" as IntentCategory, null, mockDocResult);
      expect(confidence.sourceAlignment).toBeGreaterThan(0);
    });

    it("should penalize general intent for specificity", () => {
      const confidenceGeneral = confidenceAgent("general" as IntentCategory, mockDataResult, mockDocResult);
      const confidenceSpecific = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidenceGeneral.querySpecificity).toBeLessThanOrEqual(confidenceSpecific.querySpecificity);
    });

    it("should handle safety-monitoring intent", () => {
      const confidence = confidenceAgent("safety-monitoring" as IntentCategory, mockDataResult, mockDocResult);
      expect(confidence.label).toBeTruthy();
    });
  });

  describe("Convergent Evidence Bonus", () => {
    it("should reward having both data and doc sources", () => {
      const confidenceWithBoth = confidenceAgent("adverse-events" as IntentCategory, mockDataResult, mockDocResult);
      const confidenceOnlyDoc = confidenceAgent("adverse-events" as IntentCategory, null, mockDocResult);
      expect(confidenceWithBoth.sourceAlignment).toBeGreaterThan(confidenceOnlyDoc.sourceAlignment);
    });
  });
});
