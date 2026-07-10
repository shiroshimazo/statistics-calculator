import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel";
import { GeistSans } from "geist/font/sans";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "StatSteps — Statistics Calculator",
    template: "%s | StatSteps",
  },
  description:
    "Learn mean, median, mode, and descriptive statistics through clear, step-by-step calculations.",
  applicationName: "StatSteps",
  keywords: [
    "statistics calculator",
    "mean calculator",
    "median calculator",
    "mode calculator",
    "grouped data",
    "ungrouped data",
  ],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-canvas text-ink">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 border border-ink bg-ink px-4 py-3 font-mono text-sm text-white transition-transform focus:translate-y-0"
        >
          Skip to main content
        </a>
        <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
          <SiteNavigation />
          <div className="flex min-h-dvh min-w-0 flex-col">
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <SiteFooter />
          </div>
        </div>
      </body>
    </html>
  );
}
