"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { href: "/", label: "Overview", index: "00" },
  { href: "/ungrouped-data", label: "Ungrouped data", index: "01" },
  { href: "/grouped-data", label: "Grouped data", index: "02" },
] as const;

function Wordmark() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-3" aria-label="StatSteps home">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7" fill="none">
        <rect width="32" height="32" fill="currentColor" />
        <path d="M7 23h4V13H7v10Zm7 0h4V7h-4v16Zm7 0h4v-7h-4v7Z" fill="white" />
      </svg>
      <span className="font-pixel text-xl leading-none">StatSteps</span>
    </Link>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary navigation">
      <ul className="space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`group flex min-h-11 items-center justify-between gap-4 border-b px-1 text-sm transition-colors duration-200 ${
                  isActive
                    ? "border-ink text-ink"
                    : "border-transparent text-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs" aria-hidden="true">
                  {item.index}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

export function SiteNavigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function closeMenu(restoreFocus = false) {
    setIsOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-canvas/95 px-4 backdrop-blur-sm lg:hidden">
        <Wordmark />
        <button
          ref={triggerRef}
          type="button"
          aria-label="Open navigation"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen(true)}
          className="grid size-11 place-items-center border border-border bg-canvas transition-colors hover:border-ink"
        >
          <MenuIcon open={false} />
        </button>
      </header>

      <aside className="hidden h-dvh border-r border-border bg-canvas p-7 lg:sticky lg:top-0 lg:flex lg:flex-col">
        <Wordmark />
        <div className="mt-16">
          <p className="mb-4 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            Calculators
          </p>
          <NavLinks pathname={pathname} />
        </div>
        <div className="mt-auto border-t border-border pt-5">
          <p className="font-mono text-xs leading-5 text-muted">
            Formula → substitution → answer
          </p>
        </div>
      </aside>

      {isOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation overlay"
            onClick={() => closeMenu(false)}
            className="absolute inset-0 bg-ink/45"
          />
          <aside
            ref={dialogRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute inset-y-0 right-0 flex w-[min(88vw,360px)] flex-col bg-canvas p-6 shadow-card-hover"
          >
            <div className="flex items-center justify-between gap-4">
              <Wordmark />
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close navigation"
                onClick={() => closeMenu(true)}
                className="grid size-11 place-items-center border border-border bg-canvas transition-colors hover:border-ink"
              >
                <MenuIcon open />
              </button>
            </div>
            <div className="mt-14">
              <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">
                Calculators
              </p>
              <NavLinks pathname={pathname} onNavigate={() => closeMenu(false)} />
            </div>
            <p className="mt-auto border-t border-border pt-5 font-mono text-xs leading-5 text-muted">
              Learn each calculation one step at a time.
            </p>
          </aside>
        </div>
      ) : null}
    </>
  );
}
