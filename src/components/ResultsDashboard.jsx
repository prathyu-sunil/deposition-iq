
import {
  AlertTriangle,
  GitCompare,
  ShieldCheck,
  CircleHelp,
  CheckCircle2,
  ShieldAlert,
  BarChart3,
} from "lucide-react";

import ContradictionCard from "./ContradictionCard";

export default function ResultsDashboard({ result }) {
  if (!result) return null;

  const { summary, findings, mode } = result;

  const flagged = findings.filter(
    (finding) => finding.status === "FLAGGED"
  );

  const needsReview = findings.filter(
    (finding) => finding.status === "NEEDS_REVIEW"
  );

  const dismissed = findings.filter(
    (finding) => finding.status === "DISMISSED"
  );

  const rejected = findings.filter(
    (finding) => finding.status === "REJECTED"
  );

  const stats = [
    {
      label: "Direct contradictions",
      value: summary.direct,
      icon: AlertTriangle,
      color: "text-red-700 bg-red-50",
    },
    {
      label: "Inferential contradictions",
      value: summary.inferential,
      icon: GitCompare,
      color: "text-amber-700 bg-amber-50",
    },
    {
      label: "False positives dismissed",
      value: summary.dismissed,
      icon: ShieldCheck,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Needs review",
      value: summary.needsReview,
      icon: CircleHelp,
      color: "text-blue-700 bg-blue-50",
    },
  ];

  return (
    <section
      id="analysis-results"
      className="scroll-mt-6 space-y-6"
      aria-label="Analysis results"
    >

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <BarChart3 size={24} />
            Analysis results
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {summary.total} candidate findings evaluated
          </p>

        </div>

        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">

          {mode === "DEMO"
            ? "Prepared demo analysis"
            : mode === "IDENTICAL_INPUT"
              ? "Identical transcripts"
              : "Live AI analysis"}

        </span>

      </div>

      {mode === "DEMO" && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">

          <strong>Demo mode:</strong> Candidate findings are
          prepared sample fixtures. Evidence verification,
          classification and confidence scoring are calculated
          by the application.

        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >

              <div className={`inline-flex rounded-lg p-2.5 ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
                {stat.value}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {stat.label}
              </p>

            </div>
          );
        })}

      </div>

      {flagged.length > 0 ? (
        <div className="space-y-4">

          <h3 className="text-lg font-bold text-slate-800">
            Flagged contradictions ({flagged.length})
          </h3>

          {flagged.map((finding) => (
            <ContradictionCard
              key={finding.id}
              finding={finding}
            />
          ))}

        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">

          <CheckCircle2
            size={24}
            className="shrink-0 text-emerald-600"
          />

          <div>

            <h3 className="font-semibold text-slate-900">
              No contradictions flagged
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {result.message ||
                "No candidate met the contradiction classification rules. This does not guarantee that every inconsistency has been detected."}
            </p>

          </div>

        </div>
      )}

      {needsReview.length > 0 && (
        <div className="space-y-4">

          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
            <CircleHelp size={20} className="text-blue-600" />
            Requires human review ({needsReview.length})
          </h3>

          {needsReview.map((finding) => (
            <ContradictionCard
              key={finding.id}
              finding={finding}
            />
          ))}

        </div>
      )}

      {dismissed.length > 0 && (
        <details className="rounded-xl border border-slate-200 bg-white shadow-sm">

          <summary className="cursor-pointer p-5 text-sm font-semibold text-slate-700">

            <span className="inline-flex items-center gap-2">
              <ShieldCheck
                size={19}
                className="text-emerald-600"
              />
              {dismissed.length} false positives dismissed
            </span>

          </summary>

          <div className="space-y-4 border-t border-slate-200 bg-slate-50 p-4">

            <p className="text-sm text-slate-600">
              These candidates were excluded from the
              flagged contradictions to reduce unnecessary
              review.
            </p>

            {dismissed.map((finding) => (
              <ContradictionCard
                key={finding.id}
                finding={finding}
              />
            ))}

          </div>

        </details>
      )}

      {rejected.length > 0 && (
        <details className="rounded-xl border border-red-200 bg-white">

          <summary className="cursor-pointer p-5 text-sm font-semibold text-red-700">

            <span className="inline-flex items-center gap-2">
              <ShieldAlert size={19} />
              {rejected.length} unverified candidates rejected
            </span>

          </summary>

          <div className="space-y-4 border-t border-red-100 p-4">

            {rejected.map((finding) => (
              <ContradictionCard
                key={finding.id}
                finding={finding}
              />
            ))}

          </div>

        </details>
      )}

    </section>
  );
}
