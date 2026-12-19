
import { FileText } from "lucide-react";

export default function TranscriptPanel({
  title,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  id,
}) {
  const wordCount = value.trim()
    ? value.trim().split(/\s+/).length
    : 0;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

        <div className="flex items-center gap-3">

          <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
            <FileText size={19} aria-hidden="true" />
          </div>

          <div>
            <label
              htmlFor={id}
              className="font-semibold text-slate-900"
            >
              {title}
            </label>

            <p className="text-xs text-slate-500">
              Witness testimony
            </p>
          </div>

        </div>

        <span className="text-xs text-slate-500">
          {wordCount} words
        </span>

      </div>

      <div className="p-4">

        <textarea
          id={id}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          disabled={disabled}
          readOnly={readOnly}
          maxLength={30000}
          spellCheck={false}
          placeholder="Paste the deposition transcript here..."
          className="min-h-[320px] w-full rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700 transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:bg-white disabled:opacity-60"
        />

        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">

          <span>
            {readOnly
              ? "Sample transcript"
              : "Editable transcript"}
          </span>

          <span>
            {value.length.toLocaleString()} / 30,000 characters
          </span>

        </div>

      </div>
    </section>
  );
}
