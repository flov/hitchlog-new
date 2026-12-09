import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "next-themes";

import { AuthProvider } from "@/components/auth/auth-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCurrentUser } from "@/lib/api/server";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hitchlog.com"),
  title: { default: "Hitchlog: every ride is a story", template: "%s · Hitchlog" },
  description:
    "Hitchhikers log their trips, rides and stories on Hitchlog: waiting times, drivers, vehicles and routes from more than 10,000 trips around the world.",
  openGraph: { siteName: "Hitchlog", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Not awaited: the session streams in behind <Suspense> where it is used.
  const userPromise = getCurrentUser();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var dark=matchMedia("(prefers-color-scheme: dark)").matches;var theme=t==="light"||t==="dark"?t:dark?"dark":"light";var root=document.documentElement;root.classList.add(theme);root.style.colorScheme=theme}catch(e){}})()`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <AuthProvider userPromise={userPromise}>
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </AuthProvider>
            <Toaster position="bottom-right" />
          </TooltipProvider>
        </ThemeProvider>
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          // Proxied to Umami by the /hl rewrites in next.config.ts; hits go to /hl/api/send.
          <Script src="/hl/app.js" data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID} />
        )}
      </body>
    </html>
  );
}
