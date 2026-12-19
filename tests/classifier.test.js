
import { describe, it, expect } from "vitest";
import { classifyCandidate } from "../src/lib/classifier.js";

const transcript1 = "I stayed home all evening.";
const transcript2 = "I went outside at 7 PM.";

const baseCandidate = {
  topic: "Location",
  claim1: transcript1,
  claim2: transcript2,
  type: "DIRECT",
  reasoning: "The statements concern the same evening.",
  sameSubject: true,
  temporalAlignment: "SAME",
  relationship: "EXPLICIT_CONFLICT",
  assumptions: [],
};

function classify(overrides = {}) {
  return classifyCandidate(
    { ...baseCandidate, ...overrides },
    transcript1,
    transcript2
  );
}

describe("Contradiction classification", () => {
  it("identifies a direct contradiction", () => {
    expect(classify().type).toBe("DIRECT");
  });

  it("identifies an inferential contradiction", () => {
    expect(
      classify({
        relationship: "LOGICAL_CONFLICT",
        assumptions: ["The events overlap."],
      }).type
    ).toBe("INFERENTIAL");
  });

  it("dismisses compatible statements", () => {
    const result = classify({
      relationship: "COMPATIBLE",
    });

    expect(result.type).toBe("FALSE_POSITIVE");
    expect(result.status).toBe("DISMISSED");
  });

  it("dismisses different subjects", () => {
    expect(
      classify({ sameSubject: false }).type
    ).toBe("FALSE_POSITIVE");
  });

  it("dismisses different relevant time periods", () => {
    expect(
      classify({
        temporalAlignment: "DIFFERENT",
      }).type
    ).toBe("FALSE_POSITIVE");
  });

  it("rejects fabricated evidence", () => {
    expect(
      classify({
        claim1: "I visited the warehouse.",
      }).status
    ).toBe("REJECTED");
  });

  it("requires review for unclear time periods", () => {
    expect(
      classify({
        temporalAlignment: "UNCLEAR",
      }).status
    ).toBe("NEEDS_REVIEW");
  });

  it("requires review for unclear relationships", () => {
    expect(
      classify({
        relationship: "UNCLEAR",
      }).status
    ).toBe("NEEDS_REVIEW");
  });

  it("treats conflicts requiring assumptions as inferential", () => {
    expect(
      classify({
        assumptions: ["The location was the same."],
      }).type
    ).toBe("INFERENTIAL");
  });

  it("does not blindly trust the AI classification", () => {
    expect(
      classify({
        type: "DIRECT",
        relationship: "COMPATIBLE",
      }).type
    ).toBe("FALSE_POSITIVE");
  });
});
