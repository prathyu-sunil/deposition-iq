
"use client";

import { useState } from "react";

import {
  ScanSearch,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  Info,
  FlaskConical,
  Zap,
  LockKeyhole,
} from "lucide-react";

import Header from "../components/Header";
import TranscriptPanel from "../components/TranscriptPanel";
import ResultsDashboard from "../components/ResultsDashboard";

import {
  TRANSCRIPT_1,
  TRANSCRIPT_2,
} from "../lib/sampleData";

export default function Home() {
  const [transcript1, setTranscript1] =
    useState(TRANSCRIPT_1);

  const [transcript2, setTranscript2] =
    useState(TRANSCRIPT_2);

  const [mode, setMode] = useState("demo");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const validInput =
    transcript1.trim().length >= 20 &&
    transcript2.trim().length >= 20 &&
    transcript1.length <= 30000 &&
    transcript2.length <= 30000;

  function changeMode(nextMode) {
    setMode(nextMode);
    setResult(null);
    setError("");

    if (nextMode === "demo") {
      setTranscript1(TRANSCRIPT_1);
      setTranscript2(TRANSCRIPT_2);
    }
  }

  function loadSample() {
    setTranscript1(TRANSCRIPT_1);
    setTranscript2(TRANSCRIPT_2);
    setResult(null);
    setError("");
  }

  function updateTranscript1(value) {
    setTranscript1(value);
    setResult(null);
    setError("");
  }

  function updateTranscript2(value) {
    setTranscript2(value);
    setResult(null);
    setError("");
  }

  async function handleAnalyze() {
    if (!validInput || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          transcript1,
          transcript2,
          mode,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Analysis could not be completed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">

      <Header mode={mode} />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

        <section>

          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace / Testimony analysis
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Deposition comparison
          </h2>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
            Compare two depositions from the same witness,
            identify meaningful inconsistencies, verify
            source quotations and review explainable
            confidence scores.
          </p>

        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <h3 className="font-bold text-slate-900">
                Analysis mode
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Choose how the transcripts will be analyzed.
              </p>

            </div>

            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">

              <button
                type="button"
                disabled={loading}
                aria-pressed={mode === "demo"}
                onClick={() => changeMode("demo")}
                className={`flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "demo"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <FlaskConical size={16} />
                Demo
              </button>

              <button
                type="button"
                disabled={loading}
                aria-pressed={mode === "live"}
                onClick={() => changeMode("live")}
                className={`flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "live"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Zap size={16} />
                Live AI
              </button>

            </div>

          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-blue-800">

            <Info size={18} className="mt-0.5 shrink-0" />

            <p>
              {mode === "demo"
                ? "Explore the original Marcus Webb sample without an API key. Candidate findings are prepared fixtures; the verification and scoring engines run normally."
                : "Analyze editable transcripts using Claude. A server-side API key is required. Transcript content is sent to the configured AI provider; only submit information you are authorized to share."}
            </p>

          </div>

        </section>

        <section className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h3 className="text-lg font-bold text-slate-900">
              Source transcripts
            </h3>

            <button
              type="button"
              onClick={loadSample}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw size={15} />
              Load sample
            </button>

          </div>

          <div className="grid gap-5 lg:grid-cols-2">

            <TranscriptPanel
              id="transcript-a"
              title="Deposition A"
              value={transcript1}
              onChange={updateTranscript1}
              readOnly={mode === "demo"}
              disabled={loading}
            />

            <TranscriptPanel
              id="transcript-b"
              title="Deposition B"
              value={transcript2}
              onChange={updateTranscript2}
              readOnly={mode === "demo"}
              disabled={loading}
            />

          </div>

          {!validInput && (
            <p className="text-sm text-red-700">
              Each transcript must contain between 20 and
              30,000 characters.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-2 text-xs text-slate-500">

              <LockKeyhole size={15} />

              {mode === "demo"
                ? "No external AI request in demo mode"
                : "API credentials remain on the server"}

            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!validInput || loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50 sm:w-auto"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />
                  Analyzing depositions...
                </>
              ) : (
                <>
                  <ScanSearch size={19} />
                  Analyze depositions
                </>
              )}

            </button>

          </div>

        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          >

            <AlertCircle size={22} className="shrink-0" />

            <div>
              <p className="font-semibold">Analysis failed</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>

          </div>
        )}

        {loading && (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm"
          >

            <LoaderCircle
              size={32}
              className="mx-auto animate-spin text-blue-600"
            />

            <h3 className="mt-4 font-semibold text-slate-900">
              Evaluating testimony
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Extracting candidates, verifying evidence and
              calculating confidence.
            </p>

          </div>
        )}

        <div aria-live="polite">
          <ResultsDashboard result={result} />
        </div>

        <footer className="border-t border-slate-200 py-6 text-center text-xs leading-6 text-slate-500">

          <p className="font-semibold text-slate-700">
            DepositionIQ — Evidence-first testimony analysis
          </p>

          <p className="mx-auto mt-2 max-w-2xl">
            An analytical decision-support tool, not a
            determination of witness credibility or legal
            advice. All findings require appropriate human
            verification.
          </p>

        </footer>

      </main>

    </div>
  );
}
