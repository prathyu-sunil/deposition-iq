
import { Info } from "lucide-react";

export default function ConfidenceBreakdown({
  confidence,
}) {
  if (!confidence || confidence.score === null) {
    return null;
  }

  return (
    <details className="rounded-lg border border-slate-200 bg-slate-50">

      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-700">
        View confidence breakdown
      </summary>

      <div className="space-y-4 border-t border-slate-200 p-4">

        {confidence.breakdown.map((factor) => {
          const percentage =
            factor.maxPoints > 0
              ? Math.max(
                  0,
                  Math.min(
                    100,
                    (factor.points / factor.maxPoints) * 100
                  )
                )
              : 0;

          return (
            <div key={factor.label}>

              <div className="mb-1 flex items-center justify-between gap-3 text-sm">

                <span className="font-medium text-slate-700">
                  {factor.label}
                </span>

                <span
                  className={`font-semibold tabular-nums ${
                    factor.points < 0
                      ? "text-red-700"
                      : "text-slate-900"
                  }`}
                >
                  {factor.maxPoints > 0
                    ? `${factor.points}/${factor.maxPoints}`
                    : factor.points}
                </span>

              </div>

              {factor.maxPoints > 0 && (
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">

                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${percentage}%` }}
                  />

                </div>
              )}

              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {factor.reason}
              </p>

            </div>
          );
        })}

        <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">

          <Info size={16} className="shrink-0" />

          <p>
            This score is calculated using deterministic
            application rules. It is a heuristic assessment,
            not a statistical probability of dishonesty.
          </p>

        </div>

      </div>
    </details>
  );
}
