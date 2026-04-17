import { routerAgent } from "@/lib/agents/router-agent";

describe("Router Agent", () => {
  describe("Intent Classification", () => {
    it("should classify enrollment questions correctly", () => {
      const result = routerAgent("How many subjects have enrolled?");
      expect(result.intent).toBe("enrollment");
      expect(result.needsData).toBe(true);
      expect(result.needsDocs).toBe(true);
    });

    it("should classify adverse event questions correctly", () => {
      const result = routerAgent("Are there any unresolved SAEs?");
      expect(result.intent).toBe("adverse-events");
      expect(result.needsData).toBe(true);
    });

    it("should classify site performance questions correctly", () => {
      const result = routerAgent("What's the status of Site S004?");
      expect(result.intent).toBe("site-performance");
    });

    it("should classify protocol deviation questions correctly", () => {
      const result = routerAgent("How many deviations are pending CAPA?");
      expect(result.intent).toBe("protocol-deviations");
    });

    it("should classify regulatory compliance questions correctly", () => {
      const result = routerAgent("What are the FDA reporting requirements?");
      expect(result.intent).toBe("regulatory-compliance");
      expect(result.needsData).toBe(false);
      expect(result.needsDocs).toBe(true);
    });

    it("should classify safety monitoring questions correctly", () => {
      const result = routerAgent("When is the DSMB interim analysis?");
      expect(result.intent).toBe("safety-monitoring");
    });

    it("should classify general questions to fallback intent", () => {
      const result = routerAgent("Tell me about the trial");
      expect(result.intent).toBe("general");
    });
  });

  describe("Data and Doc Agent Routing", () => {
    it("should skip data agent for regulatory compliance", () => {
      const result = routerAgent("What are the FDA requirements?");
      expect(result.needsData).toBe(false);
      expect(result.dataTables.length).toBe(0);
    });

    it("should include data agent for adverse events", () => {
      const result = routerAgent("What SAEs occurred?");
      expect(result.needsData).toBe(true);
      expect(result.dataTables).toContain("ADVERSE_EVENTS");
    });

    it("should always include doc agent except for general", () => {
      const result = routerAgent("Are there SAEs?");
      expect(result.needsDocs).toBe(true);
    });
  });

  describe("Output Formatting", () => {
    it("should return rephrased question", () => {
      const result = routerAgent("   How many subjects have enrolled?   ");
      expect(result.rephrased).toBeTruthy();
      expect(typeof result.rephrased).toBe("string");
    });

    it("should include doc keywords for intent", () => {
      const result = routerAgent("How many subjects have enrolled?");
      expect(Array.isArray(result.docKeywords)).toBe(true);
      expect(result.docKeywords.length).toBeGreaterThan(0);
    });
  });
});
