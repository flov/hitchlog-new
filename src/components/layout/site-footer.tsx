import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { NAV_LINKS } from "@/components/layout/nav-links";

export function SiteFooter() {
  return (
    <footer className="mt-24">
      <div className="asphalt h-3" aria-hidden />
      <div className="bg-road text-neutral-200">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3">
            <div className="[&_span]:text-neutral-100">
              <Logo />
            </div>
            <p className="max-w-sm text-sm text-neutral-400">
              A logbook for hitchhikers since 2008. Every trip, every ride, every wait at the side of the road, shared
              so the next person on the roadside knows what to expect.
            </p>
          </div>
          <div>
            <h2 className="mb-3 font-sans text-xs font-semibold tracking-widest text-neutral-400 uppercase">Explore</h2>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-signal">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 font-sans text-xs font-semibold tracking-widest text-neutral-400 uppercase">
              Hitchlog
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/trips/new" className="hover:text-signal">
                  Log a trip
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-signal">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-signal">
                  Privacy
                </Link>
              </li>
              <li>
                <a href="https://github.com/flov/hitchlog-nextjs" className="hover:text-signal">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
