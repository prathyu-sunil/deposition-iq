
import { describe, it, expect } from "vitest";

import {
  normalizeText,
  verifyQuote,
  verifyEvidence,
  detectUncertainty,
} from "../src/lib/evidence.js";

describe("Evidence verification", () => {
  it("normalizes whitespace and capitalization", () => {
    expect(normalizeText("  HELLO   World  "))
      .toBe("hello world");
  });

  it("accepts a quote present in the transcript", () => {
    expect(
      verifyQuote(
        "I was at home",
        "A: I was at home all evening."
      )
    ).toBe(true);
  });

  it("rejects a fabricated quote", () => {
    expect(
      verifyQuote(
        "I was at the warehouse",
        "A: I was at home all evening."
      )
    ).toBe(false);
  });

  it("rejects empty evidence", () => {
    expect(verifyQuote("", "Some testimony"))
      .toBe(false);
  });

  it("handles curly apostrophes", () => {
    expect(
      verifyQuote(
        "I don't remember",
        "I don’t remember exactly."
      )
    ).toBe(true);
  });

  it("verifies both claims", () => {
    const result = verifyEvidence(
      {
        claim1: "I stayed home.",
        claim2: "I went outside.",
      },
      "A: I stayed home.",
      "A: I went outside."
    );

    expect(result.verified).toBe(true);
  });

  it("rejects evidence when one claim is missing", () => {
    const result = verifyEvidence(
      {
        claim1: "I stayed home.",
        claim2: "I went outside.",
      },
      "A: I stayed home.",
      "A: I watched TV."
    );

    expect(result.verified).toBe(false);
  });

  it("detects uncertain language", () => {
    const result = detectUncertainty(
      "I think I went out, maybe around 7."
    );

    expect(result).toContain("i think");
    expect(result).toContain("maybe");
    expect(result).toContain("around");
  });

  it("recognizes a statement without uncertainty markers", () => {
    expect(
      detectUncertainty("I stayed home all evening.")
    ).toEqual([]);
  });
});
