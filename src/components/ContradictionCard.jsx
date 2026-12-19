
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  GitCompare,
} from "lucide-react";

import ConfidenceBreakdown from "./ConfidenceBreakdown";

export default function ContradictionCard({ finding }) {
  const isDirect = finding.type === "DIRECT";
  const isInferential = finding.type === "INFERENTIAL";
  const isDismissed = finding.status === "DISMISSED";
  const isRejected = finding.status === "REJECTED";

  const label = isDirect
    ? "Direct contradiction"
    : isInferential
      ? "Inferential contradiction"
      : isDismissed
        ? "False positive"
        : isRejected
          ? "Rejected evidence"
          : "Needs review";

  const labelStyle = isDirect
    ? "bg-red-50 text-red-700 border-red-200"
    : isInferential
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : isDismissed
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-blue-50 text-blue-700 border-blue-200";

  const score = finding.confidence?.score;

  const scoreColor =
    score >= 80
      ? "text-emerald-700"
      : score >= 60
        ? "text-amber-700"
        : "text-red-700";

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      <div className="p-5 sm:p-6">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div className="flex-1">

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${labelStyle}`}
            >
              {isDismissed ? (
                <ShieldCheck size={14} />
              ) : (
                <AlertTriangle size={14} />
              )}

              {label}
            </span>

            <h3 className="mt-3 text-lg font-bold text-slate-900">
              {finding.topic}
            </h3>

          </div>

          {typeof score === "number" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">

              <p className={`text-2xl font-bold ${scoreColor}`}>
                {score}
                <span className="text-sm text-slate-400">
                  /100
                </span>
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500">
                {finding.confidence.level} confidence
              </p>

            </div>
          )}

        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">

          {[
            {
              label: "Deposition A",
              claim: finding.claim1,
              verified: finding.evidence.claim1Verified,
            },
            {
              label: "Deposition B",
              claim: finding.claim2,
              verified: finding.evidence.claim2Verified,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >

              <div className="mb-3 flex items-center justify-between gap-2">

                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {item.label}
                </span>

                {item.verified ? (
                  <ShieldCheck
                    size={17}
                    className="text-emerald-600"
                    aria-label="Verified quotation"
                  />
                ) : (
                  <ShieldAlert
                    size={17}
                    className="text-red-600"
                    aria-label="Unverified quotation"
                  />
                )}

              </div>

              <blockquote className="border-l-2 border-slate-300 pl-3 text-sm leading-7 text-slate-800">
                &ldquo;{item.claim}&rdquo;
              </blockquote>

            </div>
          ))}

        </div>

        <div className="mt-5">

          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <GitCompare size={17} />
            Analysis
          </div>

          <p className="mt-2 text-sm leading-7 text-slate-600">
            {finding.reasoning}
          </p>

          <p className="mt-3 rounded-lg bg-slate-100 p-3 text-sm leading-relaxed text-slate-700">
            <strong>Classification rule: </strong>
            {finding.classificationReason}
          </p>

        </div>

        {finding.assumptions.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">

            <h4 className="text-sm font-semibold text-amber-900">
              Required assumptions
            </h4>

            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-amber-800">

              {finding.assumptions.map((assumption, index) => (
                <li key={index}>{assumption}</li>
              ))}

            </ul>

          </div>
        )}

        <div className="mt-4 flex items-center gap-2 text-xs font-medium">

          {finding.evidence.verified ? (
            <>
              <ShieldCheck
                size={16}
                className="text-emerald-600"
              />
              <span className="text-emerald-700">
                Both quotations verified against source transcripts
              </span>
            </>
          ) : (
            <>
              <ShieldAlert
                size={16}
                className="text-red-600"
              />
              <span className="text-red-700">
                Evidence verification failed
              </span>
            </>
          )}

        </div>

        <div className="mt-5">
          <ConfidenceBreakdown
            confidence={finding.confidence}
          />
        </div>

      </div>

    </article>
  );
}
