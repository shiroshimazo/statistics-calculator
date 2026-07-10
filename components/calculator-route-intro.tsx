import Link from "next/link";
import type { ReactNode } from "react";

type CalculatorRouteIntroProps = {
  index: string;
  title: string;
  description: string;
  inputDescription: string;
  example: string;
  learningPoints: readonly string[];
  children?: ReactNode;
};

export function CalculatorRouteIntro({
  index,
  title,
  description,
  inputDescription,
  example,
  learningPoints,
  children,
}: CalculatorRouteIntroProps) {
  return (
    <div className="px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20 xl:px-16">
      <div className="mx-auto max-w-[1180px]">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-mono text-sm text-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-ink"
        >
          ← Calculator overview
        </Link>

        <header className="mt-8 border-b border-border pb-12 sm:pb-16">
          <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.15em] text-muted">
            <span className="rounded-md bg-ink px-2 py-1 text-white">{index}</span>
            <span>Calculator</span>
          </div>
          <h1 className="mt-8 max-w-4xl font-pixel text-[clamp(3rem,8vw,6.5rem)] font-normal leading-[0.92] tracking-[-0.025em]">
            {title}
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-ink-secondary">{description}</p>
        </header>

        <div className="grid gap-5 py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] lg:py-16">
          <section className="rounded-2xl border border-border bg-canvas p-5 shadow-card sm:p-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Input format</p>
            <h2 className="mt-5 text-2xl font-medium tracking-[-0.02em]">{inputDescription}</h2>
            <div className="mt-8 border-y border-border py-6 font-mono text-base text-ink-secondary">
              {example}
            </div>
            {children ?? (
              <p className="mt-6 text-sm leading-6 text-muted">
                The interactive workspace is scaffolded here and will be connected to the calculation
                engine in its dedicated checkpoint.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface-subtle p-5 sm:p-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">You will learn</p>
            <ol className="mt-6 space-y-5">
              {learningPoints.map((point, position) => (
                <li key={point} className="grid grid-cols-[28px_1fr] gap-3 text-sm leading-6 text-ink-secondary">
                  <span className="font-mono text-xs text-muted">{String(position + 1).padStart(2, "0")}</span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
