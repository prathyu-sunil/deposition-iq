
import { detectUncertainty } from "./evidence.js";

export function calculateConfidence(finding) {
  // Only verified, flagged contradictions receive a score.
  if (
    finding.status !== "FLAGGED" ||
    !finding.evidence?.verified ||
    !["DIRECT", "INFERENTIAL"].includes(finding.type)
  ) {
    return {
      score: null,
      level: "NOT_APPLICABLE",
      breakdown: [],
    };
  }

  const uncertaintyMarkers = [
    ...detectUncertainty(finding.claim1),
    ...detectUncertainty(finding.claim2),
  ];

  const evidencePoints = 20;

  const contextPoints = finding.sameSubject
    ? 15
    : 0;

  const conflictPoints =
    finding.type === "DIRECT" ? 25 : 15;

  const certaintyPoints = Math.max(
    0,
    30 - uncertaintyMarkers.length * 8
  );

  const temporalPoints =
    finding.temporalAlignment === "SAME"
      ? 10
      : 0;

  const assumptionCount =
    finding.assumptions.length;

  const assumptionPenalty = assumptionCount * 5;

  const breakdown = [
    {
      label: "Evidence verification",
      points: evidencePoints,
      maxPoints: 20,
      reason:
        "Both quotes appear in the original transcripts.",
    },
    {
      label: "Context alignment",
      points: contextPoints,
      maxPoints: 15,
      reason: finding.sameSubject
        ? "Statements concern the same subject."
        : "Statements do not concern the same subject.",
    },
    {
      label: "Conflict strength",
      points: conflictPoints,
      maxPoints: 25,
      reason:
        finding.type === "DIRECT"
          ? "Explicit conflict between statements."
          : "Conflict requires logical inference.",
    },
    {
      label: "Statement certainty",
      points: certaintyPoints,
      maxPoints: 30,
      reason:
        uncertaintyMarkers.length === 0
          ? "No uncertainty markers detected."
          : `Detected uncertainty: ${uncertaintyMarkers.join(", ")}. Eight points deducted per marker, up to 30 points.`,
    },
    {
      label: "Temporal alignment",
      points: temporalPoints,
      maxPoints: 10,
      reason:
        finding.temporalAlignment === "SAME"
          ? "Statements refer to the same relevant period."
          : "The relevant time periods are not confirmed to match.",
    },
    {
      label: "Assumption penalty",
      points: -assumptionPenalty,
      maxPoints: 0,
      reason: `${assumptionCount} assumption(s), minus 5 points each.`,
    },
  ];

  const rawScore = breakdown.reduce(
    (total, factor) => total + factor.points,
    0
  );

  const score = Math.max(
    0,
    Math.min(100, rawScore)
  );

  let level = "LOW";

  if (score >= 80) {
    level = "HIGH";
  } else if (score >= 60) {
    level = "MEDIUM";
  }

  return {
    score,
    level,
    breakdown,
    uncertaintyMarkers,
  };
}
