"use client";

import { type FormEvent, useMemo, useRef, useState } from "react";
import {
  analyzeUngroupedData,
  type CalculationStep,
  type UngroupedStatistics,
  type ValidationIssue,
} from "@/lib/statistics";

type VarianceKind = "population" | "sample";
type ExplanationKey =
  | "mean"
  | "median"
  | "mode"
  | "range"
  | "quartiles"
  | "variance"
  | "standardDeviation";

type UngroupedCalculatorProps = {
  initialExample?: string;
};

const DEFAULT_EXAMPLE = "4, 7, 7, 9, 13";

const explanationOptions: Array<{ key: ExplanationKey; label: string }> = [
  { key: "mean", label: "Mean" },
  { key: "median", label: "Median" },
  { key: "mode", label: "Mode" },
  { key: "range", label: "Range" },
  { key: "quartiles", label: "Quartiles" },
  { key: "variance", label: "Variance" },
  { key: "standardDeviation", label: "Std. deviation" },
];

export function UngroupedCalculator({ initialExample = DEFAULT_EXAMPLE }: UngroupedCalculatorProps) {
  const [input, setInput] = useState("");
  const [varianceKind, setVarianceKind] = useState<VarianceKind>("population");
  const [selectedExplanation, setSelectedExplanation] = useState<ExplanationKey>("mean");
  const [statistics, setStatistics] = useState<UngroupedStatistics | null>(null);
  const [errors, setErrors] = useState<ValidationIssue[]>([]);
  const [announcement, setAnnouncement] = useState("Calculator ready.");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  const selectedSteps = useMemo(
    () =>
      statistics
        ? getCalculationSteps(statistics, selectedExplanation, varianceKind)
        : ([] satisfies CalculationStep[]),
    [selectedExplanation, statistics, varianceKind],
  );
  const summaryRows = useMemo(
    () => (statistics ? buildSummaryRows(statistics, varianceKind) : []),
    [statistics, varianceKind],
  );
  const canUseResults = statistics !== null;

  function focusInput() {
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function focusResults() {
    requestAnimationFrame(() => resultsHeadingRef.current?.focus());
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const analysis = analyzeUngroupedData(input);

    if (!analysis.ok) {
      setErrors(analysis.errors);
      setStatistics(null);
      setAnnouncement(
        `Input needs attention. ${analysis.errors.length} ${
          analysis.errors.length === 1 ? "issue was" : "issues were"
        } found.`,
      );
      focusInput();
      return;
    }

    setErrors([]);
    setStatistics(analysis.statistics);
    setSelectedExplanation("mean");
    setAnnouncement(`Calculated ${analysis.statistics.count} values successfully.`);
    focusResults();
  }

  function handleLoadExample() {
    setInput(initialExample);
    setErrors([]);
    setStatistics(null);
    setSelectedExplanation("mean");
    setAnnouncement("Example values loaded. Press Calculate to see the results.");
    focusInput();
  }

  function handleReset() {
    setInput("");
    setErrors([]);
    setStatistics(null);
    setSelectedExplanation("mean");
    setAnnouncement("Calculator reset.");
    focusInput();
  }

  async function handleCopy() {
    if (!statistics) return;

    if (!navigator.clipboard?.writeText) {
      setAnnouncement("Clipboard copy is unavailable in this browser.");
      return;
    }

    await navigator.clipboard.writeText(buildPlainTextReport(statistics, varianceKind, selectedSteps));
    setAnnouncement("Copied the current results and selected explanation.");
  }

  function handleDownloadCsv() {
    if (!statistics) return;

    if (!URL.createObjectURL) {
      setAnnouncement("CSV export is unavailable in this browser.");
      return;
    }

    const blob = new Blob([buildCsvReport(statistics, varianceKind)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "ungrouped-statistics.csv";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setAnnouncement("CSV export prepared.");
  }

  const describedBy = errors.length > 0 ? "ungrouped-helper ungrouped-errors" : "ungrouped-helper";

  return (
    <div className="mt-8 space-y-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <label htmlFor="ungrouped-values" className="text-sm font-medium text-ink">
            Values
          </label>
          <p id="ungrouped-helper" className="mt-2 text-sm leading-6 text-muted">
            Separate finite numbers with commas, spaces, or new lines. Decimals and negatives are
            allowed.
          </p>
          <textarea
            ref={inputRef}
            id="ungrouped-values"
            name="values"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-describedby={describedBy}
            aria-invalid={errors.length > 0}
            rows={7}
            className="mt-4 min-h-44 w-full resize-y border border-border bg-canvas px-4 py-3 text-base leading-6 text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted focus:border-border-strong focus:shadow-input"
            placeholder="Example: 4, 7, 7, 9, 13"
          />
        </div>

        {errors.length > 0 ? (
          <div
            id="ungrouped-errors"
            role="alert"
            className="border border-ink bg-canvas p-4 text-sm leading-6 text-ink"
          >
            <p className="font-medium">Fix the input before calculating:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errors.map((error) => (
                <li key={`${error.code}-${error.index ?? "global"}-${error.token ?? ""}`}>
                  {error.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <fieldset className="border border-border p-4">
          <legend className="px-1 font-mono text-xs uppercase tracking-[0.14em] text-muted">
            Variance setting
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 border border-border bg-canvas p-3 transition-colors hover:border-border-strong">
              <input
                type="radio"
                name="variance-kind"
                value="population"
                checked={varianceKind === "population"}
                onChange={() => setVarianceKind("population")}
                className="mt-1 size-4 accent-black"
              />
              <span>
                <span className="block text-sm font-medium text-ink">Population</span>
                <span className="block text-xs leading-5 text-muted">Divide variance by N.</span>
              </span>
            </label>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 border border-border bg-canvas p-3 transition-colors hover:border-border-strong">
              <input
                type="radio"
                name="variance-kind"
                value="sample"
                checked={varianceKind === "sample"}
                onChange={() => setVarianceKind("sample")}
                className="mt-1 size-4 accent-black"
              />
              <span>
                <span className="block text-sm font-medium text-ink">Sample</span>
                <span className="block text-xs leading-5 text-muted">Divide variance by n − 1.</span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <button type="submit" className="min-h-11 bg-ink px-4 py-3 text-sm text-white">
            Calculate
          </button>
          <button
            type="button"
            onClick={handleLoadExample}
            className="min-h-11 border border-border bg-canvas px-4 py-3 text-sm text-ink transition-colors hover:border-border-strong"
          >
            Use example
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-11 border border-border bg-canvas px-4 py-3 text-sm text-ink transition-colors hover:border-border-strong"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!canUseResults}
            className="min-h-11 border border-border bg-canvas px-4 py-3 text-sm text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:text-muted"
          >
            Copy results
          </button>
        </div>
      </form>

      <p role="status" aria-live="polite" className="text-sm leading-6 text-muted">
        {announcement}
      </p>

      <section aria-labelledby="ungrouped-results-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Results</p>
            <h2
              ref={resultsHeadingRef}
              id="ungrouped-results-heading"
              tabIndex={-1}
              className="mt-3 text-2xl font-medium tracking-[-0.02em] outline-none"
            >
              {statistics ? "Calculated summary" : "No calculation yet"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={!canUseResults}
            className="min-h-11 border border-border bg-canvas px-4 py-3 text-sm text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:text-muted"
          >
            Download CSV
          </button>
        </div>

        {statistics ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {summaryRows.map((row) => (
              <article key={row.label} className="border border-border bg-canvas p-4">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                  {row.label}
                </p>
                <p className="mt-3 break-words text-xl leading-7 text-ink">{row.value}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-border bg-surface-subtle p-5 text-sm leading-6 text-muted">
            Enter values and press Calculate to see summaries and worked steps.
          </div>
        )}
      </section>

      {statistics ? (
        <section aria-labelledby="ungrouped-steps-heading" className="space-y-5">
          <div className="border-t border-border pt-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Explain</p>
            <h2 id="ungrouped-steps-heading" className="mt-3 text-2xl font-medium tracking-[-0.02em]">
              Step-by-step calculation
            </h2>
          </div>

          <div aria-label="Choose explanation" className="flex flex-wrap gap-2">
            {explanationOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={selectedExplanation === option.key}
                onClick={() => setSelectedExplanation(option.key)}
                className={`min-h-11 border px-3 py-2 text-sm transition-colors ${
                  selectedExplanation === option.key
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-canvas text-ink hover:border-border-strong"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <ol className="space-y-4">
            {selectedSteps.map((step) => (
              <li key={step.id} className="rounded-2xl border border-border bg-canvas p-5 shadow-card">
                <h3 className="text-lg font-medium tracking-[-0.01em]">{step.label}</h3>
                <p className="mt-3 text-sm leading-6 text-ink-secondary">{step.explanation}</p>
                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                      Formula
                    </dt>
                    <dd className="mt-2 break-words font-mono leading-6 text-ink">{step.formula}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                      Substitution
                    </dt>
                    <dd className="mt-2 break-words font-mono leading-6 text-ink">
                      {step.substitution}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                      Result
                    </dt>
                    <dd className="mt-2 break-words font-mono leading-6 text-ink">{step.result}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}

function getCalculationSteps(
  statistics: UngroupedStatistics,
  selectedExplanation: ExplanationKey,
  varianceKind: VarianceKind,
): CalculationStep[] {
  switch (selectedExplanation) {
    case "mean":
      return statistics.mean.steps;
    case "median":
      return statistics.median.steps;
    case "mode":
      return statistics.mode.steps;
    case "range":
      return statistics.range.steps;
    case "quartiles":
      return statistics.quartiles.steps;
    case "variance":
      return statistics.variance[varianceKind].steps;
    case "standardDeviation":
      return statistics.standardDeviation[varianceKind].steps;
  }
}

function buildSummaryRows(statistics: UngroupedStatistics, varianceKind: VarianceKind) {
  const variance = statistics.variance[varianceKind];
  const standardDeviation = statistics.standardDeviation[varianceKind];
  const varianceLabel = varianceKind === "population" ? "Population" : "Sample";

  return [
    { label: "Count", value: formatNumber(statistics.count) },
    { label: "Mean", value: formatNumber(statistics.mean.value) },
    { label: "Median", value: formatNumber(statistics.median.value) },
    {
      label: "Mode",
      value: statistics.mode.hasMode ? formatList(statistics.mode.values) : "No mode",
    },
    { label: "Range", value: formatNumber(statistics.range.value) },
    {
      label: "Quartiles",
      value: `Q1 ${formatNumber(statistics.quartiles.q1)} · Q2 ${formatNumber(
        statistics.quartiles.q2,
      )} · Q3 ${formatNumber(statistics.quartiles.q3)}`,
    },
    {
      label: `${varianceLabel} variance`,
      value: variance.value === null ? "Unavailable" : formatNumber(variance.value),
    },
    {
      label: `${varianceLabel} std. deviation`,
      value: standardDeviation.value === null ? "Unavailable" : formatNumber(standardDeviation.value),
    },
    { label: "Sorted values", value: formatList(statistics.sortedValues) },
  ];
}

function buildPlainTextReport(
  statistics: UngroupedStatistics,
  varianceKind: VarianceKind,
  steps: readonly CalculationStep[],
): string {
  const summary = buildSummaryRows(statistics, varianceKind)
    .map((row) => `${row.label}: ${row.value}`)
    .join("\n");
  const explanation = steps
    .map(
      (step) =>
        `${step.label}\nFormula: ${step.formula}\nSubstitution: ${step.substitution}\nResult: ${step.result}`,
    )
    .join("\n\n");

  return `Ungrouped statistics\n\n${summary}\n\nSelected explanation\n${explanation}`;
}

function buildCsvReport(statistics: UngroupedStatistics, varianceKind: VarianceKind): string {
  const summaryRows = buildSummaryRows(statistics, varianceKind).map((row) => [
    "summary",
    row.label,
    row.value,
  ]);
  const inputRows = statistics.values.map((value, index) => [
    "input",
    `Value ${index + 1}`,
    formatNumber(value),
  ]);
  const sortedRows = statistics.sortedValues.map((value, index) => [
    "sorted",
    `Value ${index + 1}`,
    formatNumber(value),
  ]);

  return [["section", "label", "value"], ...summaryRows, ...inputRows, ...sortedRows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n");
}

function escapeCsvCell(value: string): string {
  if (!/[",\n\r]/.test(value)) {
    return value;
  }

  return `"${value.replaceAll('"', '""')}"`;
}

function formatList(values: readonly number[]): string {
  return values.map(formatNumber).join(", ");
}

function formatNumber(value: number): string {
  const normalizedValue = Object.is(value, -0) ? 0 : value;

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(normalizedValue);
}
