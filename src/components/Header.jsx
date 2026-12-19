
import { Scale, ShieldCheck } from "lucide-react";

export default function Header({ mode }) {
  return (
    <header className="border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">

        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
            <Scale
              size={26}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              DepositionIQ
            </h1>

            <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
              Legal Intelligence Workspace
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex">
            <ShieldCheck size={16} />
            Evidence-first analysis
          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              mode === "live"
                ? "border-emerald-800 bg-emerald-950 text-emerald-300"
                : "border-amber-800 bg-amber-950 text-amber-300"
            }`}
          >
            {mode === "live" ? "Live mode" : "Demo mode"}
          </span>

        </div>
      </div>
    </header>
  );
}
