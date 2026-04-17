import {
  validateQueryRequest,
  sanitizeQuestion,
  createValidationErrorResponse,
  ValidationResult,
} from "@/lib/request-validation";

describe("Request Validation", () => {
  describe("validateQueryRequest", () => {
    it("should accept valid query request", () => {
      const result = validateQueryRequest({
        question: "How many subjects have enrolled?",
      });

      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it("should accept valid query with sessionId", () => {
      const result = validateQueryRequest({
        question: "How many subjects?",
        sessionId: "session-123",
      });

      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it("should reject missing question field", () => {
      const result = validateQueryRequest({
        sessionId: "session-123",
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "question",
            code: "MISSING_FIELD",
          }),
        ])
      );
    });

    it("should reject non-string question", () => {
      const result = validateQueryRequest({
        question: 123,
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "question",
            code: "INVALID_TYPE",
          }),
        ])
      );
    });

    it("should reject empty question", () => {
      const result = validateQueryRequest({
        question: "   ",
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "question",
            code: "EMPTY_VALUE",
          }),
        ])
      );
    });

    it("should warn on short questions", () => {
      const result = validateQueryRequest({
        question: "hi",
      });

      expect(result.valid).toBe(true); // short but not empty — produces a warning, not an error
      expect(result.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: "SHORT_INPUT",
          }),
        ])
      );
    });

    it("should warn on very long questions", () => {
      const longQuestion = "a".repeat(2001);
      const result = validateQueryRequest({
        question: longQuestion,
      });

      expect(result.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: "LONG_INPUT",
          }),
        ])
      );
    });

    it("should warn on non-string sessionId", () => {
      const result = validateQueryRequest({
        question: "How many?",
        sessionId: 123,
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "sessionId",
            code: "INVALID_TYPE",
          }),
        ])
      );
    });

    it("should warn on invalid sessionId format", () => {
      const result = validateQueryRequest({
        question: "How many?",
        sessionId: "invalid@session!",
      });

      expect(result.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "sessionId",
            code: "INVALID_FORMAT",
          }),
        ])
      );
    });

    it("should warn on unknown fields", () => {
      const result = validateQueryRequest({
        question: "How many?",
        unknownField: "value",
      });

      expect(result.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "unknownField",
            code: "UNKNOWN_FIELD",
          }),
        ])
      );
    });

    it("should reject non-object body", () => {
      const result = validateQueryRequest("string");

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: "INVALID_TYPE",
          }),
        ])
      );
    });

    it("should reject null body", () => {
      const result = validateQueryRequest(null);

      expect(result.valid).toBe(false);
    });
  });

  describe("sanitizeQuestion", () => {
    it("should trim whitespace", () => {
      const result = sanitizeQuestion("  How many subjects?  ");
      expect(result).toBe("How many subjects?");
    });

    it("should collapse multiple spaces", () => {
      const result = sanitizeQuestion("How    many    subjects?");
      expect(result).toBe("How many subjects?");
    });

    it("should replace newlines with spaces", () => {
      const result = sanitizeQuestion("How many\nsubjects?");
      expect(result).toBe("How many subjects?");
    });

    it("should handle mixed whitespace", () => {
      const result = sanitizeQuestion("  How\n\n  many  \r\n  subjects?  ");
      expect(result).toBe("How many subjects?");
    });

    it("should truncate to 2000 characters", () => {
      const longText = "a".repeat(3000);
      const result = sanitizeQuestion(longText);
      expect(result.length).toBe(2000);
    });

    it("should preserve valid punctuation", () => {
      const result = sanitizeQuestion("What's the status (really)?");
      expect(result).toBe("What's the status (really)?");
    });
  });

  describe("createValidationErrorResponse", () => {
    it("should create error response with errors only", () => {
      const errors = [
        { field: "question", message: "Required", code: "MISSING" },
      ];
      const response = createValidationErrorResponse(errors);

      expect(response.error).toBe("Validation failed");
      expect(response.details.errors).toHaveLength(1);
      expect(response.details.warnings).toBeUndefined();
    });

    it("should create error response with errors and warnings", () => {
      const errors = [
        { field: "question", message: "Required", code: "MISSING" },
      ];
      const warnings = [
        { field: "sessionId", message: "Invalid format", code: "FORMAT" },
      ];
      const response = createValidationErrorResponse(errors, warnings);

      expect(response.details.errors).toHaveLength(1);
      expect(response.details.warnings).toHaveLength(1);
    });

    it("should include error codes", () => {
      const errors = [
        { field: "question", message: "Required", code: "MISSING_FIELD" },
      ];
      const response = createValidationErrorResponse(errors);

      expect(response.details.errors[0].code).toBe("MISSING_FIELD");
    });
  });
});
