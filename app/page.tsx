import Link from "next/link";

const calculators = [
  {
    href: "/ungrouped-data",
    index: "01",
    title: "Ungrouped data",
    description:
      "Start with a raw list of values. See how sorting, frequency, and arithmetic lead to each result.",
    sample: "4 · 7 · 7 · 9 · 13",
    measures: ["Mean", "Median", "Mode", "Quartiles"],
  },
  {
    href: "/grouped-data",
    index: "02",
    title: "Grouped data",
    description:
      "Work from class intervals and frequencies. Follow midpoint and cumulative-frequency calculations.",
    sample: "0–10 / 10–20 / 20–30",
    measures: ["Estimated mean", "Median", "Mode", "Variance"],
  },
] as const;

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20 xl:px-16">
      <div className="mx-auto max-w-[1180px]">
        <section aria-labelledby="home-title" className="border-b border-border pb-14 sm:pb-16">
          <div className="mb-10 flex items-center justify-between gap-6 font-mono text-xs uppercase tracking-[0.16em] text-muted">
            <span>Descriptive statistics</span>
            <span aria-hidden="true">00 / Start</span>
          </div>
          <h1
            id="home-title"
            className="max-w-[880px] text-balance font-pixel text-[clamp(2.65rem,7vw,5.75rem)] font-normal leading-[0.96] tracking-[-0.025em]"
          >
            Understand the answer, not just the number.
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-7 text-ink-secondary sm:text-xl sm:leading-8">
            Calculate descriptive statistics for raw values or frequency tables.
            Every result is designed to show its working in direct, beginner-friendly language.
          </p>
        </section>

        <section aria-labelledby="choose-calculator" className="py-14 sm:py-16">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">Choose a format</p>
              <h2 id="choose-calculator" className="mt-3 text-2xl font-medium tracking-[-0.02em]">
                How is your data arranged?
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted">
              Select the structure that matches the values in your question.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {calculators.map((calculator) => (
              <Link
                key={calculator.href}
                href={calculator.href}
                aria-labelledby={`calculator-${calculator.index}-title`}
                aria-describedby={`calculator-${calculator.index}-description`}
                className="group flex min-h-[360px] flex-col rounded-2xl border border-border bg-canvas p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="rounded-md bg-ink px-2 py-1 font-mono text-xs text-white">
                    {calculator.index}
                  </span>
                  <span className="grid size-11 place-items-center border border-border transition-colors duration-200 group-hover:border-ink">
                    <ArrowIcon />
                  </span>
                </div>
                <div className="mt-auto pt-14">
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                    {calculator.sample}
                  </p>
                  <h3
                    id={`calculator-${calculator.index}-title`}
                    className="mt-4 font-pixel text-4xl font-normal leading-none sm:text-[2.75rem]"
                  >
                    {calculator.title}
                  </h3>
                  <p
                    id={`calculator-${calculator.index}-description`}
                    className="mt-5 max-w-lg leading-7 text-ink-secondary"
                  >
                    {calculator.description}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2" aria-label="Included measures">
                    {calculator.measures.map((measure) => (
                      <span
                        key={measure}
                        className="rounded-md border border-border bg-surface-subtle px-2 py-1 font-mono text-xs text-muted"
                      >
                        {measure}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid border-y border-border md:grid-cols-3" aria-label="Learning approach">
          {[
            ["01", "See the formula", "Each symbol is introduced before it is used."],
            ["02", "Follow the values", "Numbers are substituted one step at a time."],
            ["03", "Check the result", "Intermediate totals make the final answer traceable."],
          ].map(([index, title, description], position) => (
            <div
              key={index}
              className={`py-7 md:px-7 ${position > 0 ? "border-t border-border md:border-l md:border-t-0" : ""}`}
            >
              <span className="font-mono text-xs text-muted">{index}</span>
              <h2 className="mt-5 text-lg font-medium">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
