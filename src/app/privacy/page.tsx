import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Hitchlog collects, uses and shares personal data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">Legal</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Privacy policy</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Hitchlog is a logbook for hitchhikers. This page explains what personal data we collect, why we keep it, and
        how you can ask us about it. Last updated 9 December 2026.
      </p>

      <div className="mt-10 space-y-10 text-[15px] leading-7 text-foreground/90">
        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Who runs Hitchlog</h2>
          <p>
            Hitchlog is a personal project run by Florian Vallen. The website is at{" "}
            <a href="https://hitchlog.com" className="underline underline-offset-4 hover:text-foreground">
              hitchlog.com
            </a>
            . For privacy questions, use the{" "}
            <Link href="/contact" className="underline underline-offset-4 hover:text-foreground">
              contact form
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">What we collect</h2>
          <p>Depending on how you use the site, we may process:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium text-foreground">Account data</strong> — email address, username,
              password (stored hashed), optional gender and date of birth, and profile fields you choose to fill in
              (about you, languages, city/country, Trustroots / Couchsurfing / BeWelcome handles).
            </li>
            <li>
              <strong className="font-medium text-foreground">Trip and ride data</strong> — routes, places, distances,
              waiting times, experiences, vehicle and driver details you enter, stories, tags, photos and YouTube
              links.
            </li>
            <li>
              <strong className="font-medium text-foreground">Community activity</strong> — comments, likes and
              messages you send to other hitchhikers through the site.
            </li>
            <li>
              <strong className="font-medium text-foreground">Contact messages</strong> — name, email and message from
              the contact form.
            </li>
            <li>
              <strong className="font-medium text-foreground">Sign-in data</strong> — if you use Google sign-in, we
              receive your Google account identifier, verified email and name so we can create or link your Hitchlog
              account.
            </li>
            <li>
              <strong className="font-medium text-foreground">Technical data</strong> — IP address and basic request
              logs needed to run the server, rate-limit abuse and keep sessions working.
            </li>
            <li>
              <strong className="font-medium text-foreground">Usage statistics</strong> — the pages you view, the
              referring site, browser, operating system, device type, screen size, language and the country and city
              derived from your IP address. We count visits with Umami, which runs on our own server, sets no cookies
              and does not store your IP address.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Cookies and local storage</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              An access token cookie keeps you signed in for a short time after login. A longer-lived httpOnly refresh
              cookie renews that session until you sign out.
            </li>
            <li>Your theme preference (light / dark / system) is stored in the browser&apos;s local storage.</li>
            <li>
              We do not use advertising cookies or third-party analytics trackers. Our own visitor statistics (Umami)
              work without cookies.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Why we use it</h2>
          <p>We use this data to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>create and manage your account;</li>
            <li>publish the hitchhiking logbook (trips, rides, stories, profiles and statistics);</li>
            <li>send account emails such as confirmation and password reset;</li>
            <li>deliver contact-form and user-to-user messages;</li>
            <li>keep the service secure and working;</li>
            <li>see how many people visit and which pages they read, so we can improve the site.</li>
          </ul>
          <p>
            The legal bases we rely on are performing the service you asked for (your account and trips) and our
            legitimate interest in running a public hitchhiking archive and protecting the site.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">What is public</h2>
          <p>
            Hitchlog is a public logbook. Usernames, profiles, trips, rides, stories, photos, comments and likes are
            visible to anyone on the internet. Your email address is never shown on your profile or elsewhere on the
            site.
          </p>
          <p>
            Think twice before posting personal details about other people (drivers, fellow travellers) in stories or
            photos. You control what you publish; we do not review every entry before it goes live.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Who else sees data</h2>
          <p>We share data only when needed to run Hitchlog:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium text-foreground">Hosting and storage</strong> — the API and database run
              on a VPS; trip photos are stored with Amazon S3.
            </li>
            <li>
              <strong className="font-medium text-foreground">Google</strong> — Maps / Directions when you plan a
              route, and Google Identity if you choose &quot;Sign in with Google&quot;.
            </li>
            <li>
              <strong className="font-medium text-foreground">OpenStreetMap services</strong> — Photon and Nominatim
              for place search and reverse geocoding.
            </li>
            <li>
              <strong className="font-medium text-foreground">YouTube</strong> — if you embed a video, the
              privacy-enhanced player loads only after a visitor clicks play.
            </li>
            <li>
              <strong className="font-medium text-foreground">Email delivery</strong> — transactional mail (account
              and contact messages) goes through our SMTP provider.
            </li>
          </ul>
          <p>We do not sell personal data or use it for advertising.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">How long we keep it</h2>
          <p>
            Account, trip and community data stay for as long as your account exists, because the logbook is the
            product. Contact-form messages are handled as ordinary email. Server logs are kept only as long as needed
            for operations and security. You can delete trips and rides yourself; to delete your whole account or get
            an export, write through the contact form.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Your choices</h2>
          <p>You can:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>edit your profile and delete or change trips and rides while signed in;</li>
            <li>ask for a copy of the personal data we hold about you;</li>
            <li>ask us to correct inaccurate data or delete your account;</li>
            <li>object to processing that relies on legitimate interest, where applicable.</li>
          </ul>
          <p>
            Send those requests via the{" "}
            <Link href="/contact" className="underline underline-offset-4 hover:text-foreground">
              contact form
            </Link>
            . We may need to confirm you control the account before acting.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Children</h2>
          <p>
            Hitchlog is not aimed at children. If you believe a child has created an account, contact us and we will
            remove it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">Changes</h2>
          <p>
            If this policy changes in a meaningful way, we will update this page and the date at the top. Continued
            use of Hitchlog after a change means you accept the updated policy.
          </p>
        </section>
      </div>
    </div>
  );
}
