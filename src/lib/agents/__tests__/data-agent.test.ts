import { dataAgent } from "@/lib/agents/data-agent";
import type { IntentCategory } from "@/lib/agent-types";

describe("Data Agent", () => {
  describe("Enrollment Intent", () => {
    it("should return enrollment findings when queried", () => {
      const result = dataAgent(
        "How many subjects have enrolled?",
        "enrollment" as IntentCategory,
        ["ENROLLMENT_TIMELINE", "SUBJECTS"]
      );

      expect(result.findings).toBeTruthy();
      expect(result.findings).toContain("enrolled");
      expect(result.sources.length).toBeGreaterThan(0);
    });

    it("should include target enrollment in findings", () => {
      const result = dataAgent(
        "What is the enrollment status?",
        "enrollment" as IntentCategory,
        ["ENROLLMENT_TIMELINE", "SUBJECTS"]
      );

      expect(result.findings).toContain("Target enrollment");
    });

    it("should cite structured data sources", () => {
      const result = dataAgent(
        "How many subjects enrolled?",
        "enrollment" as IntentCategory,
        ["ENROLLMENT_TIMELINE", "SUBJECTS"]
      );

      expect(result.sources).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: "structured",
            table: expect.any(String),
          }),
        ])
      );
    });
  });

  describe("Adverse Events Intent", () => {
    it("should return AE findings when queried", () => {
      const result = dataAgent(
        "Are there any unresolved SAEs?",
        "adverse-events" as IntentCategory,
        ["ADVERSE_EVENTS"]
      );

      expect(result.findings).toBeTruthy();
      expect(result.findings.length).toBeGreaterThan(0);
    });

    it("should include SAE information", () => {
      const result = dataAgent(
        "What are the serious adverse events?",
        "adverse-events" as IntentCategory,
        ["ADVERSE_EVENTS"]
      );

      expect(result.findings).toContain("XB-447");
    });
  });

  describe("Site Performance Intent", () => {
    it("should return site performance findings", () => {
      const result = dataAgent(
        "How are the sites performing?",
        "site-performance" as IntentCategory,
        ["SITES", "SUBJECTS"]
      );

      expect(result.findings).toBeTruthy();
      expect(result.findings).toContain("site");
    });
  });

  describe("Protocol Deviations Intent", () => {
    it("should return protocol deviation findings", () => {
      const result = dataAgent(
        "How many deviations are there?",
        "protocol-deviations" as IntentCategory,
        ["PROTOCOL_DEVIATIONS"]
      );

      expect(result.findings).toBeTruthy();
      expect(result.sources.length).toBeGreaterThan(0);
    });
  });

  describe("Safety Monitoring Intent", () => {
    it("should return safety monitoring findings", () => {
      const result = dataAgent(
        "What is the safety status?",
        "safety-monitoring" as IntentCategory,
        ["ADVERSE_EVENTS", "PROTOCOL_DEVIATIONS"]
      );

      expect(result.findings).toBeTruthy();
    });
  });

  describe("Source Citation", () => {
    it("should include table name in sources", () => {
      const result = dataAgent(
        "How many subjects?",
        "enrollment" as IntentCategory,
        ["SUBJECTS"]
      );

      expect(result.sources[0]).toHaveProperty("table");
      expect(typeof result.sources[0].table).toBe("string");
    });

    it("should include field names in sources", () => {
      const result = dataAgent(
        "How many subjects?",
        "enrollment" as IntentCategory,
        ["SUBJECTS"]
      );

      expect(result.sources[0]).toHaveProperty("fields");
      expect(Array.isArray(result.sources[0].fields)).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should handle empty table list gracefully", () => {
      const result = dataAgent(
        "Some question",
        "general" as IntentCategory,
        []
      );

      expect(result.findings).toBeTruthy();
      expect(typeof result.findings).toBe("string");
    });

    it("should return findings for general intent", () => {
      const result = dataAgent(
        "Tell me about the trial",
        "general" as IntentCategory,
        []
      );

      expect(result.findings).toBeTruthy();
      expect(result.findings).toContain("ONCO-301");
    });
  });
});
