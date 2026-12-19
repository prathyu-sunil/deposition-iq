
// Normalize formatting without changing the meaning
// of the original testimony.
export function normalizeText(text) {
  if (typeof text !== "string") {
    return "";
  }

  return text
    .normalize("NFKC")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// Check whether the quoted evidence actually
// appears in the supplied transcript.
export function verifyQuote(quote, transcript) {
  const normalizedQuote = normalizeText(quote);
  const normalizedTranscript = normalizeText(transcript);

  if (!normalizedQuote || !normalizedTranscript) {
    return false;
  }

  return normalizedTranscript.includes(normalizedQuote);
}

// Verify both pieces of evidence independently.
export function verifyEvidence(
  candidate,
  transcript1,
  transcript2
) {
  const claim1Verified = verifyQuote(
    candidate.claim1,
    transcript1
  );

  const claim2Verified = verifyQuote(
    candidate.claim2,
    transcript2
  );

  return {
    claim1Verified,
    claim2Verified,
    verified: claim1Verified && claim2Verified,
  };
}

// Detect language that expresses uncertainty.
const UNCERTAINTY_PATTERNS = [
  /\bi think\b/gi,
  /\bmaybe\b/gi,
  /\bperhaps\b/gi,
  /\bpossibly\b/gi,
  /\bprobably\b/gi,
  /\bmight\b/gi,
  /\baround\b/gi,
  /\bapproximately\b/gi,
  /\babout\b/gi,
  /\bnot sure\b/gi,
  /\bdon't remember\b/gi,
  /\bdo not remember\b/gi,
  /\bcan't recall\b/gi,
  /\bcannot recall\b/gi,
  /\bdon't think\b/gi,
  /\bnot certain\b/gi,
  /\bor something\b/gi,
];

export function detectUncertainty(text) {
  const normalized = normalizeText(text);

  return UNCERTAINTY_PATTERNS.flatMap(
    (pattern) => normalized.match(pattern) || []
  );
}
