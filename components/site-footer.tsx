import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-4 py-8 sm:px-6 lg:px-10 xl:px-16">
      <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-4 text-sm text-muted sm:flex-row sm:items-center">
        <p>StatSteps — descriptive statistics, shown clearly.</p>
        <div className="flex gap-6">
          <Link className="min-h-11 content-center transition-colors hover:text-ink" href="/ungrouped-data">
            Ungrouped
          </Link>
          <Link className="min-h-11 content-center transition-colors hover:text-ink" href="/grouped-data">
            Grouped
          </Link>
        </div>
      </div>
    </footer>
  );
}
