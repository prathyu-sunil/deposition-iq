
import { NextResponse } from "next/server";

import {
  AnalysisRequestSchema,
} from "../../../lib/schemas.js";

import {
  analyzeWithClaude,
} from "../../../lib/claude.js";

import {
  classifyCandidate,
} from "../../../lib/classifier.js";

import {
  calculateConfidence,
} from "../../../lib/confidence.js";

import {
  normalizeText,
} from "../../../lib/evidence.js";

import { DEMO_CANDIDATES } from "../../../lib/demo.js";

import {
  TRANSCRIPT_1,
  TRANSCRIPT_2,
} from "../../../lib/sampleData.js";

export const runtime = "nodejs";

function errorResponse(message, status, code) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      code,
    },
    { status }
  );
}

export async function POST(request) {
  let body;

  // Validate the incoming JSON.
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Invalid JSON request.",
      400,
      "INVALID_JSON"
    );
  }

  const validation =
    AnalysisRequestSchema.safeParse(body);

  if (!validation.success) {
    return errorResponse(
      "Each transcript must contain between 20 and 30,000 characters.",
      400,
      "INVALID_INPUT"
    );
  }

  const { transcript1, transcript2, mode } =
  validation.data;

    if (mode === "demo") {
    const matchesSample =
        normalizeText(transcript1) ===
        normalizeText(TRANSCRIPT_1) &&
        normalizeText(transcript2) ===
        normalizeText(TRANSCRIPT_2);

    if (!matchesSample) {
        return errorResponse(
        "Demo mode supports only the original sample transcripts. Switch to live mode to analyze custom transcripts.",
        400,
        "DEMO_SAMPLE_ONLY"
        );
    }
    }

  if (
    normalizeText(transcript1) ===
    normalizeText(transcript2)
  ) {
    return NextResponse.json({
      success: true,
      mode: "IDENTICAL_INPUT",
      findings: [],
      summary: {
        direct: 0,
        inferential: 0,
        dismissed: 0,
        needsReview: 0,
        rejected: 0,
        total: 0,
      },
      message: "The two transcripts are identical.",
    });
  }

  try {
    const candidates =
        mode === "demo"
            ? DEMO_CANDIDATES
            : await analyzeWithClaude(
                transcript1,
                transcript2
            );

    const seen = new Set();
    const findings = [];

    for (const candidate of candidates) {
      // Avoid repeated evidence pairs.
      const key = JSON.stringify([
        normalizeText(candidate.claim1),
        normalizeText(candidate.claim2),
      ]);

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);

      const classified = classifyCandidate(
        candidate,
        transcript1,
        transcript2
      );

      const confidence =
        calculateConfidence(classified);

      findings.push({
        ...classified,
        id: `finding-${findings.length + 1}`,
        confidence,
      });
    }

    // Display stronger flagged findings first.
    findings.sort(
      (a, b) =>
        (b.confidence.score ?? -1) -
        (a.confidence.score ?? -1)
    );

    const summary = {
      direct: findings.filter(
        (f) => f.type === "DIRECT"
      ).length,

      inferential: findings.filter(
        (f) => f.type === "INFERENTIAL"
      ).length,

      dismissed: findings.filter(
        (f) => f.status === "DISMISSED"
      ).length,

      needsReview: findings.filter(
        (f) => f.status === "NEEDS_REVIEW"
      ).length,

      rejected: findings.filter(
        (f) => f.status === "REJECTED"
      ).length,

      total: findings.length,
    };

    return NextResponse.json({
      success: true,
      mode: mode === "demo" ? "DEMO" : "LIVE",
      findings,
      summary,
    });
  
    } catch (error) {
        const status = error?.status;
        const message = error?.message || "";

        // Log only non-sensitive diagnostic information.
        console.error("Analysis failed:", {
        name: error?.name,
        status,
        });

        if (message === "API_KEY_MISSING") {
        return errorResponse(
            "Claude API key is not configured. Add it to .env.local.",
            503,
            "API_KEY_MISSING"
        );
        }

        if (
        status === 400 &&
        /credit balance|insufficient credits/i.test(message)
        ) {
        return errorResponse(
            "The Claude API account has insufficient credits. Please check your billing settings.",
            503,
            "INSUFFICIENT_CREDITS"
        );
        }

        if (status === 401) {
        return errorResponse(
            "Claude API authentication failed. Check your API key.",
            502,
            "AUTHENTICATION_FAILED"
        );
        }

        if (status === 403) {
        return errorResponse(
            "The API account does not have permission to perform this analysis.",
            502,
            "PERMISSION_DENIED"
        );
        }

        if (status === 404) {
        return errorResponse(
            "The configured Claude model is unavailable. Check ANTHROPIC_MODEL in your environment settings.",
            503,
            "MODEL_UNAVAILABLE"
        );
        }

        if (status === 429) {
        return errorResponse(
            "AI service rate limit reached. Please try again later.",
            429,
            "RATE_LIMIT"
        );
        }

        if (status === 529) {
        return errorResponse(
            "The AI service is temporarily overloaded. Please try again later.",
            503,
            "SERVICE_OVERLOADED"
        );
        }

        if (
        [
            "INVALID_AI_JSON",
            "INVALID_AI_RESPONSE",
            "EMPTY_AI_RESPONSE",
            "AI_RESPONSE_TRUNCATED",
        ].includes(message)
        ) {
        return errorResponse(
            "The AI returned an incomplete or invalid response. Please try again.",
            502,
            "INVALID_AI_OUTPUT"
        );
        }

        if (error?.name === "APIConnectionTimeoutError") {
        return errorResponse(
            "The AI analysis timed out. Please try again.",
            504,
            "TIMEOUT"
        );
        }

        if (error?.name === "APIConnectionError") {
        return errorResponse(
            "Unable to connect to the AI service. Please check your connection and try again.",
            503,
            "CONNECTION_FAILED"
        );
        }

        return errorResponse(
        "Analysis could not be completed. Please try again.",
        502,
        "ANALYSIS_FAILED"
        );
    }
    }
