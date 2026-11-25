"use client";

import Link from "next/link";
import type { ReactElement } from "react";

import { locations } from "@/data/locations";
import { site } from "@/data/site-content";
import SiteIcon from "@/components/SiteIcon";
import InstagramSection from "@/components/InstagramSection";
import InstagramReelsSection from "@/components/InstagramReelsSection";
import AccessibilityNavButton from "@/components/AccessibilityNavButton";
import { openCookieSettings } from "@/lib/cookie-preferences";
import { getMenuHref } from "@/lib/menu-link";

type Props = {
  variant?: "default" | "minimal";
  showReels?: boolean;
};

export default function SiteFooter({ variant = "minimal", showReels = true }: Props): ReactElement {
  const footerLinks = [
    { href: "/locations", label: "Locations" },
    { href: "/catering", label: "Catering" },
    { href: "/our-story", label: "Our story" },
    { href: "/careers", label: "Careers" },
    { href: "/faq", label: "FAQ" },
  ];

  if (variant === "minimal") {
    return (
      <footer className="site-footer is-editorial">
        <InstagramSection />
        {showReels && <InstagramReelsSection />}
        <div className="section-shell footer-main">
          <div className="footer-brand">
            <p className="footer-description">{site.tagline}<br />San Diego, California.</p>
          </div>
          <nav aria-label="Footer navigation" className="footer-navigation">
            <p className="footer-label">Explore</p>
            <div className="footer-links">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>
              ))}
            </div>
            <p className="footer-label mt-5">Our shops</p>
            <div className="footer-links">
              {locations.map((location) => (
                <Link key={location.slug} href={`/locations/${location.slug}`} prefetch={false}>{location.name}</Link>
              ))}
            </div>
          </nav>
          <div className="footer-order">
            <h2 className="footer-heading">Come hungry.</h2>
            <Link href="/order-online" prefetch={false} className="brand-btn px-6 py-3 text-xs">
              Order online<SiteIcon name="arrow" className="h-4 w-4" />
            </Link>
            <nav aria-label="Social media" className="footer-socials">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Prime Taco Shop on Instagram (opens in a new tab)">Instagram</a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Prime Taco Shop on Facebook (opens in a new tab)">Facebook</a>
            </nav>
          </div>
        </div>
        <div className="section-shell footer-bottom">
          <p>© {new Date().getFullYear()} Prime Taco Shop.</p>
          <button type="button" onClick={openCookieSettings} className="footer-cookie-settings">Cookie settings</button>
          <AccessibilityNavButton showLabel />
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="section-shell footer-main">
        <div>
          <p className="mt-4 text-sm text-white/70">{site.tagline} Proudly San Diego.</p>
        </div>
        <nav aria-label="Footer navigation" className="footer-links">
          {footerLinks.map((link) => <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>)}
        </nav>
        <div className="footer-order">
          <p className="font-display text-2xl">Hungry yet?</p>
          <Link href="/order-online" prefetch={false} className="brand-btn mt-4 gap-3 px-6 py-4 text-sm">Order online<SiteIcon name="arrow" /></Link>
          <div className="mt-5 flex gap-5 text-sm text-white/75">
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={site.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
        </div>
      </div>
      <section className="section-shell border-t border-white/15 py-8" aria-labelledby="footer-locations-title">
        <h2 id="footer-locations-title" className="font-display text-xl">Our locations</h2>
        <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {locations.map((location) => (
            <li key={location.slug}>
              <h3 className="font-display text-base font-semibold">
                <Link href={`/locations/${location.slug}`} prefetch={false} className="hover:underline hover:underline-offset-4">{location.name}</Link>
              </h3>
              <div className="mt-2 flex flex-col items-start text-sm">
                {location.phone && (
                  <a href={`tel:${location.phone}`} aria-label={`Call ${location.name} at ${location.phone}`} className="inline-flex min-h-11 items-center gap-2 text-white/75 hover:text-white hover:underline hover:underline-offset-4">
                    <SiteIcon name="phone" className="h-4 w-4" />{location.phone}
                  </a>
                )}
                <Link href={getMenuHref(location)} prefetch={false} aria-label={`View ${location.name} menu`} className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline hover:underline-offset-4">
                  View menu<SiteIcon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <div className="section-shell footer-bottom">
        <p>© {new Date().getFullYear()} Prime Taco Shop. All rights reserved.</p>
        <button type="button" onClick={openCookieSettings} className="min-h-11 underline underline-offset-4">Cookie settings</button>
        <AccessibilityNavButton showLabel />
        <p>San Diego, California</p>
      </div>
    </footer>
  );
}
