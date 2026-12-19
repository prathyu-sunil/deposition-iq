
import { z } from "zod";

export const CONTRADICTION_TYPES = {
  DIRECT: "DIRECT",
  INFERENTIAL: "INFERENTIAL",
  FALSE_POSITIVE: "FALSE_POSITIVE",
};

export const AnalysisRequestSchema = z.object({
  transcript1: z.string().trim().min(20).max(30000),
  transcript2: z.string().trim().min(20).max(30000),
  mode: z.enum(["demo", "live"]).default("live"),
});

export const CandidateSchema = z.object({
  topic: z.string().trim().min(1).max(200),

  claim1: z.string().trim().min(1).max(4000),
  claim2: z.string().trim().min(1).max(4000),

  type: z.enum([
    "DIRECT",
    "INFERENTIAL",
    "FALSE_POSITIVE",
  ]),

  reasoning: z.string().trim().min(1).max(2000),

  sameSubject: z.boolean(),

  temporalAlignment: z.enum([
    "SAME",
    "DIFFERENT",
    "UNCLEAR",
  ]),

  relationship: z.enum([
    "EXPLICIT_CONFLICT",
    "LOGICAL_CONFLICT",
    "COMPATIBLE",
    "UNCLEAR",
  ]),

  assumptions: z.array(z.string().min(1)).max(10),
});

export const ClaudeResponseSchema = z.object({
  candidates: z.array(CandidateSchema).max(50),
});
