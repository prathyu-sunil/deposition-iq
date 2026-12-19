
import { describe, it, expect } from "vitest";

import { DEMO_CANDIDATES } from "../src/lib/demo.js";

import {
  TRANSCRIPT_1,
  TRANSCRIPT_2,
} from "../src/lib/sampleData.js";

import {
  ClaudeResponseSchema,
} from "../src/lib/schemas.js";

import {
  classifyCandidate,
} from "../src/lib/classifier.js";

import {
  calculateConfidence,
} from "../src/lib/confidence.js";

const findings = DEMO_CANDIDATES.map((candidate) => {
  const classified = classifyCandidate(
    candidate,
    TRANSCRIPT_1,
    TRANSCRIPT_2
  );

  return {
    ...classified,
    confidence: calculateConfidence(classified),
  };
});

describe("Demo analysis pipeline", () => {
  it("validates all demo candidates", () => {
    const result = ClaudeResponseSchema.safeParse({
      candidates: DEMO_CANDIDATES,
    });

    expect(result.success).toBe(true);
  });

  it("produces six findings", () => {
    expect(findings).toHaveLength(6);
  });

  it("verifies every evidence pair", () => {
    expect(
      findings.every((f) => f.evidence.verified)
    ).toBe(true);
  });

  it("identifies two direct contradictions", () => {
    expect(
      findings.filter((f) => f.type === "DIRECT")
    ).toHaveLength(2);
  });

  it("dismisses three false positives", () => {
    expect(
      findings.filter((f) => f.status === "DISMISSED")
    ).toHaveLength(3);
  });

  it("sends unclear testimony for human review", () => {
    expect(
      findings.filter(
        (f) => f.status === "NEEDS_REVIEW"
      )
    ).toHaveLength(1);
  });

  it("does not flag unsupported inferential conflicts", () => {
    expect(
      findings.filter(
        (f) => f.type === "INFERENTIAL"
      )
    ).toHaveLength(0);
  });

  it("calculates the whereabouts confidence score", () => {
    const finding = findings.find(
      (f) => f.topic === "Whereabouts on November 3rd"
    );

    expect(finding.confidence.score).toBe(76);
  });

  it("calculates the sleep-time confidence score", () => {
    const finding = findings.find(
      (f) => f.topic === "Time of going to sleep"
    );

    expect(finding.confidence.score).toBe(76);
  });

  it("does not score dismissed or unresolved findings", () => {
    const unflagged = findings.filter(
      (f) => f.status !== "FLAGGED"
    );

    expect(
      unflagged.every(
        (f) => f.confidence.score === null
      )
    ).toBe(true);
  });
});
