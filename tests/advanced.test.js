
import { describe, it, expect } from "vitest";
import { classifyCandidate } from "../src/lib/classifier.js";
import { calculateConfidence } from "../src/lib/confidence.js";
import { CandidateSchema } from "../src/lib/schemas.js";

function analyzePair(transcript1, transcript2, overrides = {}) {
  const candidate = CandidateSchema.parse({
    topic: "Synthetic testimony comparison",
    claim1: transcript1,
    claim2: transcript2,
    type: "DIRECT",
    reasoning: "Compare the relevant witness statements.",
    sameSubject: true,
    temporalAlignment: "SAME",
    relationship: "EXPLICIT_CONFLICT",
    assumptions: [],
    ...overrides,
  });

  const finding = classifyCandidate(
    candidate,
    transcript1,
    transcript2
  );

  return {
    ...finding,
    confidence: calculateConfidence(finding),
  };
}

describe("Advanced testimony scenarios", () => {
  it("flags an explicit factual contradiction", () => {
    const result = analyzePair(
      "I was inside the warehouse at 7 PM on November 3rd.",
      "I was not inside the warehouse at 7 PM on November 3rd."
    );

    expect(result.type).toBe("DIRECT");
    expect(result.status).toBe("FLAGGED");
    expect(result.confidence.score).toBe(100);
  });

  it("flags an inferential contradiction involving access", () => {
    const result = analyzePair(
      "I had no access to the warehouse on November 3rd.",
      "I unlocked the warehouse with my own key at 7 PM on November 3rd.",
      {
        relationship: "LOGICAL_CONFLICT",
        assumptions: [
          "Unlocking the warehouse establishes the relevant form of access.",
        ],
      }
    );

    expect(result.type).toBe("INFERENTIAL");
    expect(result.status).toBe("FLAGGED");
    expect(result.confidence.score).toBe(85);
  });

  it("flags a logical contradiction involving physical presence", () => {
    const result = analyzePair(
      "I remained inside my office continuously from 6 PM to 9 PM.",
      "I personally signed a delivery receipt at a separate warehouse at 7 PM.",
      {
        relationship: "LOGICAL_CONFLICT",
        assumptions: [
          "The warehouse and office are physically separate locations.",
        ],
      }
    );

    expect(result.type).toBe("INFERENTIAL");
    expect(result.confidence.score).toBe(85);
  });

  it("dismisses compatible activities", () => {
    const result = analyzePair(
      "I ordered dinner at 7 PM.",
      "I purchased groceries that evening.",
      {
        relationship: "COMPATIBLE",
      }
    );

    expect(result.type).toBe("FALSE_POSITIVE");
    expect(result.status).toBe("DISMISSED");
    expect(result.confidence.score).toBeNull();
  });

  it("dismisses changes across different time periods", () => {
    const result = analyzePair(
      "I owned a grey Honda Civic in January.",
      "I did not own a grey Honda Civic in September.",
      {
        temporalAlignment: "DIFFERENT",
      }
    );

    expect(result.type).toBe("FALSE_POSITIVE");
    expect(result.status).toBe("DISMISSED");
  });

  it("distinguishes knowing someone from meeting them", () => {
    const result = analyzePair(
      "I had never met Daniel in person.",
      "I knew Daniel through mutual friends.",
      {
        sameSubject: false,
        relationship: "COMPATIBLE",
      }
    );

    expect(result.type).toBe("FALSE_POSITIVE");
    expect(result.confidence.score).toBeNull();
  });

  it("does not treat different locations as identical", () => {
    const result = analyzePair(
      "I have never entered the warehouse.",
      "I have visited the street where the warehouse is located.",
      {
        sameSubject: false,
        relationship: "COMPATIBLE",
      }
    );

    expect(result.type).toBe("FALSE_POSITIVE");
  });

  it("requires review when the relevant date is unknown", () => {
    const result = analyzePair(
      "I had never heard of Daniel before November 3rd.",
      "I knew of Daniel through mutual friends.",
      {
        temporalAlignment: "UNCLEAR",
        relationship: "LOGICAL_CONFLICT",
      }
    );

    expect(result.status).toBe("NEEDS_REVIEW");
    expect(result.confidence.score).toBeNull();
  });

  it("requires review for ambiguous time estimates", () => {
    const result = analyzePair(
      "I think I arrived around 7 PM.",
      "I might have arrived closer to 8 PM.",
      {
        relationship: "UNCLEAR",
      }
    );

    expect(result.status).toBe("NEEDS_REVIEW");
    expect(result.confidence.score).toBeNull();
  });

  it("rejects fabricated quotations", () => {
    const result = analyzePair(
      "I stayed at home all evening.",
      "I watched television at home.",
      {
        claim2: "I visited the warehouse at midnight.",
      }
    );

    expect(result.status).toBe("REJECTED");
    expect(result.evidence.verified).toBe(false);
    expect(result.confidence.score).toBeNull();
  });

  it("rejects quotations taken from the wrong transcript", () => {
    const result = analyzePair(
      "I stayed home all evening.",
      "I went to the warehouse.",
      {
        claim1: "I went to the warehouse.",
        claim2: "I stayed home all evening.",
      }
    );

    expect(result.status).toBe("REJECTED");
  });

  it("penalizes uncertain inferential testimony", () => {
    const result = analyzePair(
      "I had no access to the warehouse.",
      "I think I might have unlocked the warehouse, maybe around 7 PM.",
      {
        relationship: "LOGICAL_CONFLICT",
        assumptions: [
          "Unlocking the warehouse establishes access.",
        ],
      }
    );

    expect(result.type).toBe("INFERENTIAL");
    expect(result.confidence.score).toBe(55);
    expect(result.confidence.level).toBe("LOW");
  });

  it("reduces confidence when multiple assumptions are needed", () => {
    const result = analyzePair(
      "I remained inside my office throughout the evening.",
      "I personally collected a package from another building.",
      {
        relationship: "LOGICAL_CONFLICT",
        assumptions: [
          "The package was collected during the relevant evening.",
          "The other building was physically separate.",
          "Collecting the package required physical presence.",
        ],
      }
    );

    expect(result.type).toBe("INFERENTIAL");
    expect(result.confidence.score).toBe(75);
    expect(result.confidence.level).toBe("MEDIUM");
  });

  it("overrides an incorrect AI contradiction label", () => {
    const result = analyzePair(
      "I ate breakfast at home.",
      "I drank coffee at home.",
      {
        type: "DIRECT",
        relationship: "COMPATIBLE",
      }
    );

    expect(result.type).toBe("FALSE_POSITIVE");
    expect(result.status).toBe("DISMISSED");
  });

  it("produces identical results for repeated analysis", () => {
    const transcript1 = "I was at home throughout the evening.";
    const transcript2 = "I left home at 7 PM that evening.";

    const first = analyzePair(transcript1, transcript2);
    const second = analyzePair(transcript1, transcript2);

    expect(first).toEqual(second);
  });
});
