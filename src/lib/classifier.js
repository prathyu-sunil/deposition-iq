
import { verifyEvidence } from "./evidence.js";

export function classifyCandidate(
  candidate,
  transcript1,
  transcript2
) {
  const evidence = verifyEvidence(
    candidate,
    transcript1,
    transcript2
  );

  const result = (type, status, reason) => ({
    ...candidate,
    type,
    status,
    classificationReason: reason,
    evidence,
  });

  // Rule 1: Both quotes must exist in the transcripts.
  if (!evidence.verified) {
    return result(
      null,
      "REJECTED",
      "One or both quotes could not be verified."
    );
  }

  // Rule 2: Different subjects are not comparable.
  if (!candidate.sameSubject) {
    return result(
      "FALSE_POSITIVE",
      "DISMISSED",
      "The statements concern different subjects or scopes."
    );
  }

  // Rule 3: Different time periods may explain a change.
  if (candidate.temporalAlignment === "DIFFERENT") {
    return result(
      "FALSE_POSITIVE",
      "DISMISSED",
      "The statements refer to different relevant time periods."
    );
  }

  // Rule 4: Compatible statements are not contradictions.
  if (candidate.relationship === "COMPATIBLE") {
    return result(
      "FALSE_POSITIVE",
      "DISMISSED",
      "Both statements can reasonably be true."
    );
  }

  // Rule 5: Unresolved context requires human review.
  if (
    candidate.temporalAlignment === "UNCLEAR" ||
    candidate.relationship === "UNCLEAR"
  ) {
    return result(
      null,
      "NEEDS_REVIEW",
      "There is insufficient context to establish a contradiction."
    );
  }

  // Rule 6: Explicit conflict without extra assumptions.
  if (
    candidate.relationship === "EXPLICIT_CONFLICT" &&
    candidate.assumptions.length === 0
  ) {
    return result(
      "DIRECT",
      "FLAGGED",
      "The statements explicitly conflict in the same context."
    );
  }

  // Rule 7: Conflicts requiring logical inference.
  if (
    candidate.relationship === "LOGICAL_CONFLICT" ||
    candidate.relationship === "EXPLICIT_CONFLICT"
  ) {
    return result(
      "INFERENTIAL",
      "FLAGGED",
      "The conflict depends on logical inference or assumptions."
    );
  }

  return result(
    null,
    "NEEDS_REVIEW",
    "The relationship could not be established."
  );
}
