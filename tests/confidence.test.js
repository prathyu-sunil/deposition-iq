
import { describe, it, expect } from "vitest";
import { calculateConfidence } from "../src/lib/confidence.js";

const baseFinding = {
  type: "DIRECT",
  status: "FLAGGED",
  claim1: "I stayed home all evening.",
  claim2: "I went outside.",
  sameSubject: true,
  temporalAlignment: "SAME",
  assumptions: [],
  evidence: {
    verified: true,
  },
};

function calculate(overrides = {}) {
  return calculateConfidence({
    ...baseFinding,
    ...overrides,
  });
}

describe("Independent confidence scoring", () => {
  it("calculates the maximum score correctly", () => {
    expect(calculate().score).toBe(100);
  });

  it("assigns fewer points to inferential conflicts", () => {
    expect(
      calculate({ type: "INFERENTIAL" }).score
    ).toBe(90);
  });

  it("reduces confidence for uncertain language", () => {
    expect(
      calculate({
        claim2: "I think I went outside, maybe around 7.",
      }).score
    ).toBe(91);
  });

  it("applies the assumption penalty", () => {
    expect(
      calculate({
        type: "INFERENTIAL",
        assumptions: ["The events overlap."],
      }).score
    ).toBe(85);
  });

  it("does not score dismissed findings", () => {
    expect(
      calculate({
        status: "DISMISSED",
        type: "FALSE_POSITIVE",
      }).score
    ).toBeNull();
  });

  it("does not score rejected findings", () => {
    expect(
      calculate({ status: "REJECTED" }).score
    ).toBeNull();
  });

  it("does not score unresolved findings", () => {
    expect(
      calculate({ status: "NEEDS_REVIEW" }).score
    ).toBeNull();
  });

  it("does not score unverified evidence", () => {
    expect(
      calculate({
        evidence: { verified: false },
      }).score
    ).toBeNull();
  });

  it("never produces a negative score", () => {
    expect(
      calculate({
        assumptions: Array(30).fill("Assumption"),
      }).score
    ).toBe(0);
  });

  it("provides an explainable scoring breakdown", () => {
    const result = calculate();

    const total = result.breakdown.reduce(
      (sum, item) => sum + item.points,
      0
    );

    expect(total).toBe(result.score);
  });

  it("ignores confidence values supplied by the AI", () => {
    expect(
      calculate({
        confidence: 12,
        score: 5,
      }).score
    ).toBe(100);
  });

  it("produces consistent results", () => {
    expect(calculate()).toEqual(calculate());
  });
});
