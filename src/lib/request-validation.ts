// ─── Request Validation Middleware ─────────────────────────────────────────────
// Centralized validation logic for API requests
// Can be used in Next.js middleware or directly in route handlers

import type { QueryRequest } from "./agent-types";

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Validate a QueryRequest
 * @param data - The request data to validate
 * @returns ValidationResult with errors and warnings
 */
export function validateQueryRequest(data: unknown): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Check if data is an object
  if (!data || typeof data !== "object") {
    errors.push({
      field: "root",
      message: "Request body must be a JSON object",
      code: "INVALID_TYPE",
    });
    return { valid: false, errors, warnings };
  }

  const body = data as Record<string, unknown>;

  // Validate question field
  if (!("question" in body)) {
    errors.push({
      field: "question",
      message: "The 'question' field is required",
      code: "MISSING_FIELD",
    });
  } else if (typeof body.question !== "string") {
    errors.push({
      field: "question",
      message: "The 'question' field must be a string",
      code: "INVALID_TYPE",
    });
  } else {
    const question = body.question.trim();

    if (question.length === 0) {
      errors.push({
        field: "question",
        message: "The 'question' field cannot be empty",
        code: "EMPTY_VALUE",
      });
    } else if (question.length < 3) {
      warnings.push({
        field: "question",
        message: "Very short questions may not be classified accurately",
        code: "SHORT_INPUT",
      });
    } else if (question.length > 2000) {
      warnings.push({
        field: "question",
        message: "Very long questions may be truncated or time out",
        code: "LONG_INPUT",
      });
    }
  }

  // Validate optional sessionId field if present
  if ("sessionId" in body && body.sessionId !== undefined) {
    if (typeof body.sessionId !== "string") {
      errors.push({
        field: "sessionId",
        message: "The 'sessionId' field must be a string if provided",
        code: "INVALID_TYPE",
      });
    } else if (!/^[a-z0-9-]+$/i.test(body.sessionId)) {
      warnings.push({
        field: "sessionId",
        message: "Session ID should contain only alphanumeric characters and hyphens",
        code: "INVALID_FORMAT",
      });
    }
  }

  // Check for unexpected fields (not in the QueryRequest schema)
  const allowedFields = ["question", "sessionId"];
  for (const key of Object.keys(body)) {
    if (!allowedFields.includes(key)) {
      warnings.push({
        field: key,
        message: `Unknown field '${key}' will be ignored`,
        code: "UNKNOWN_FIELD",
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Sanitize a question string to prevent injection attacks
 * @param question - The question to sanitize
 * @returns Sanitized question
 */
export function sanitizeQuestion(question: string): string {
  return question
    .trim()
    .replace(/[\n\r]+/g, " ") // Replace newlines with spaces
    .replace(/\s+/g, " ") // Collapse multiple spaces
    .slice(0, 2000); // Max 2000 chars
}

/**
 * Create a validation error response
 * @param errors - Array of validation errors
 * @param warnings - Array of validation warnings
 * @returns Error response object
 */
export function createValidationErrorResponse(
  errors: ValidationError[],
  warnings?: ValidationError[]
) {
  return {
    error: "Validation failed",
    details: {
      errors: errors.map((e) => ({
        field: e.field,
        message: e.message,
        code: e.code,
      })),
      warnings:
        warnings && warnings.length > 0
          ? warnings.map((w) => ({
              field: w.field,
              message: w.message,
              code: w.code,
            }))
          : undefined,
    },
  };
}

/**
 * Middleware-style validation that can be used in Next.js
 * @param request - Next.js Request object
 * @returns Validation result and parsed body (if valid)
 */
export async function validateRequest(request: Request): Promise<{
  valid: boolean;
  body?: QueryRequest;
  error?: string;
  validationResult?: ValidationResult;
}> {
  // Check content type
  const contentType = request.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    return {
      valid: false,
      error: "Content-Type must be application/json",
    };
  }

  // Parse JSON
  let body: unknown;
  try {
    body = await request.json();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse JSON";
    return {
      valid: false,
      error: `Invalid JSON: ${message}`,
    };
  }

  // Validate
  const validationResult = validateQueryRequest(body);
  if (!validationResult.valid) {
    return {
      valid: false,
      validationResult,
      error: "Request validation failed",
    };
  }

  // Sanitize and return
  const queryBody = body as QueryRequest;
  return {
    valid: true,
    body: {
      ...queryBody,
      question: sanitizeQuestion(queryBody.question),
    },
    validationResult,
  };
}
