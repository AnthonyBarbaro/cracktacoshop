"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactElement } from "react";

import DeliveryLinks from "@/components/DeliveryLinks";
import AccessibilityNavButton, { AccessibilityIcon } from "@/components/AccessibilityNavButton";
import LocationOpenBadge from "@/components/LocationOpenBadge";
import SiteIcon from "@/components/SiteIcon";
import StoreLocationSearch from "@/components/StoreLocationSearch";
import StoreWelcome from "@/components/StoreWelcome";
import { locations } from "@/data/locations";
import { site } from "@/data/site-content";
import { openAccessibilitySettings } from "@/lib/accessibility-preferences";
import { OPEN_DELIVERY_OPTIONS_EVENT } from "@/lib/delivery-options";
import { getGoogleMapsDirectionsUrl } from "@/lib/google-maps";
import { getMenuHref } from "@/lib/menu-link";
import {
  getShoppingLocationSlugServerSnapshot,
  getShoppingLocationSlugSnapshot,
  subscribeToShoppingLocationChanges,
  setStoredShoppingLocationSlug,
} from "@/lib/shopping-location";

import styles from "./SiteHeader.module.css";

type Props = {
  ctaHref?: string;
  ctaLabel?: string;
};

function getRouteLocationSlug(pathname: string): string | undefined {
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "locations" && segments[1]) {
    return segments[1];
  }

  if (segments[0] === "menu" && segments[1] && segments[2] === "embed") {
    return segments[1];
  }

  return undefined;
}

export default function SiteHeader({
  ctaHref = "/order-online",
  ctaLabel = "Order Online",
}: Props): ReactElement {
  const router = useRouter();
  const pathname = usePathname();
  const isEditorial = pathname === "/";
  const routeLocationSlug = getRouteLocationSlug(pathname);
  const storedShoppingSlug = useSyncExternalStore(
    subscribeToShoppingLocationChanges,
    getShoppingLocationSlugSnapshot,
    getShoppingLocationSlugServerSnapshot,
  );
  const [nearestStoreSlug, setNearestStoreSlug] = useState<string | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<"menu" | "locations" | "welcome" | "delivery" | "order" | null>(null);
  const [orderLocationSlug, setOrderLocationSlug] = useState<string>("");
  const [deliveryLocationSlug, setDeliveryLocationSlug] = useState<string>("");
  const isMenuOpen = activeDrawer !== null;
  const isWelcomeOpen = activeDrawer === "welcome";
  const isDeliveryOpen = activeDrawer === "delivery";
  const isOrderOpen = activeDrawer === "order";
  const isLocationPickerOpen = activeDrawer === "locations" || isWelcomeOpen;
  const mobileMenuPanelRef = useRef<HTMLElement | null>(null);
  const mobileMenuCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuToggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const locationButtonRef = useRef<HTMLButtonElement | null>(null);
  const orderLocationSelectRef = useRef<HTMLSelectElement | null>(null);

  const shoppingSlug = routeLocationSlug ?? storedShoppingSlug;
  const shoppingLocation = useMemo(
    () => locations.find((location) => location.slug === shoppingSlug),
    [shoppingSlug],
  );
  const menuHref = getMenuHref(shoppingLocation);
  const links = [
    { href: "/locations", label: "Locations" },
    { href: "/catering", label: "Catering" },
  ];
  const deliveryLocation = locations.find((location) => location.slug === (deliveryLocationSlug || shoppingSlug));
  const orderLocation = locations.find((location) => location.slug === (orderLocationSlug || shoppingSlug));

  const shoppingLabel = shoppingLocation?.name ?? "Select a location";
  const pickerLocations = nearestStoreSlug
    ? [...locations].sort((a, b) => Number(b.slug === nearestStoreSlug) - Number(a.slug === nearestStoreSlug))
    : locations;
  const selectedDirectionsUrl = shoppingLocation
    ? getGoogleMapsDirectionsUrl({
        address: shoppingLocation.address,
        placeId: shoppingLocation.placeId,
        googleMapsUrl: shoppingLocation.googleMapsUrl,
      })
    : undefined;
  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const openMenu = () => {
    setActiveDrawer("menu");
  };

  const openOrder = (): void => {
    setOrderLocationSlug("");
    setActiveDrawer("order");
  };

  const openLocationPicker = (): void => {
    setNearestStoreSlug(null);
    setActiveDrawer(shoppingLocation ? "locations" : "welcome");
  };

  const applyShoppingLocation = (slug: string) => {
    if (!slug) {
      return;
    }

    setStoredShoppingLocationSlug(slug);
  };

  const closeMenu = () => {
    setActiveDrawer(null);
  };

  const handleSelectStore = (slug: string): void => {
    applyShoppingLocation(slug);
    closeMenu();

    if (routeLocationSlug && routeLocationSlug !== slug) {
      router.push(pathname.startsWith("/menu/") ? `/menu/${slug}/embed` : `/locations/${slug}`);
    }
  };

  useEffect(() => {
    if (
      !routeLocationSlug ||
      !locations.some((location) => location.slug === routeLocationSlug)
    ) {
      return;
    }

    setStoredShoppingLocationSlug(routeLocationSlug);
  }, [routeLocationSlug]);

  useEffect(() => {
    const onOpenDelivery = (event: Event): void => {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug;
      setDeliveryLocationSlug(locations.find((location) => location.slug === slug)?.slug ?? "");
      setActiveDrawer("delivery");
    };

    window.addEventListener(OPEN_DELIVERY_OPTIONS_EVENT, onOpenDelivery);
    return () => window.removeEventListener(OPEN_DELIVERY_OPTIONS_EVENT, onOpenDelivery);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const panel = mobileMenuPanelRef.current;

    if (!panel) {
      return;
    }

    const fallbackToggleButton = menuToggleButtonRef.current;
    const fallbackLocationButton = locationButtonRef.current;
    const previousFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (activeDrawer === "welcome") {
      panel.querySelector<HTMLElement>("#mobile-menu-title")?.focus();
    } else {
      mobileMenuCloseButtonRef.current?.focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveDrawer(null);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = Array.from(panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");

      if (focusableElements.length === 0) {
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const activeElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      [previousFocusedElement, fallbackLocationButton, fallbackToggleButton]
        .find((element) => element && element !== document.body && element.isConnected && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden")
        ?.focus();
    };
  }, [activeDrawer, isMenuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <header className={`site-header is-editorial${isEditorial ? " is-home" : ""}`}>
        <div className={`section-shell header-inner ${styles.inner}`}>
          <Link href="/" prefetch={false} className={styles.brand} aria-label="Prime Taco Shop home">
            <Image src="/newlogo.png" alt="Prime Taco Shop — Home of Tri-Tip Taco" width={3822} height={2378} sizes="(max-width: 639px) 106px, 152px" priority className="site-logo" data-home-logo-target />
          </Link>

          <nav className={styles.navigation} aria-label="Primary navigation">
            <a href={menuHref} className={styles.navigationLink}>Menu</a>
            {links.map((link) => (
              <Link key={link.href} href={link.href} prefetch={false} className={styles.navigationLink} aria-current={isLinkActive(link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <button ref={locationButtonRef} type="button" onClick={openLocationPicker} className={styles.locationButton} aria-label={shoppingLocation ? `Change store, ${shoppingLocation.name}` : "Choose a store"} aria-expanded={isLocationPickerOpen} aria-controls="mobile-site-menu" aria-haspopup="dialog">
              <SiteIcon name="pin" className={styles.locationIcon} />
              <span className={styles.locationLabel}>{shoppingLabel}</span>
              <span className={styles.locationChevron} aria-hidden="true" />
            </button>
            {ctaHref === "/order-online" ? (
              <button type="button" onClick={openOrder} className={styles.orderButton} aria-haspopup="dialog" aria-controls="mobile-site-menu" aria-expanded={isOrderOpen}>
                {ctaLabel}
              </button>
            ) : (
              <Link href={ctaHref} prefetch={false} className={styles.orderButton}>{ctaLabel}</Link>
            )}
            <button ref={menuToggleButtonRef} type="button" onClick={openMenu} className={styles.menuButton} aria-label="Open menu" aria-expanded={activeDrawer === "menu"} aria-controls="mobile-site-menu">
              <SiteIcon name="menu" className="h-6 w-6" />
            </button>
            <span className={styles.accessibility}><AccessibilityNavButton /></span>
          </div>
        </div>
      </header>

      <div className={`site-drawer-layer is-editorial ${isMenuOpen ? "is-open" : ""} ${isWelcomeOpen ? "is-welcome" : ""} ${isDeliveryOpen ? "is-delivery" : ""} ${isOrderOpen ? "is-order" : ""}`} inert={!isMenuOpen} aria-hidden={!isMenuOpen}>
        <button type="button" onClick={closeMenu} className="site-drawer-backdrop" aria-label={isOrderOpen ? "Close ordering options overlay" : isDeliveryOpen ? "Close delivery options overlay" : isLocationPickerOpen ? "Close store selector overlay" : "Close menu overlay"} tabIndex={-1} />
        <aside ref={mobileMenuPanelRef} id="mobile-site-menu" className={`site-drawer ${isWelcomeOpen ? "store-welcome-dialog" : ""}${isDeliveryOpen ? " delivery-drawer" : ""}${isOrderOpen ? " order-drawer" : ""}`} role="dialog" aria-modal="true" aria-labelledby="mobile-menu-title" aria-describedby={isOrderOpen ? "order-description" : isDeliveryOpen ? "delivery-description" : isLocationPickerOpen ? "store-picker-description" : undefined}>
          {isWelcomeOpen ? (
            <>
              <button ref={mobileMenuCloseButtonRef} type="button" onClick={closeMenu} className="menu-toggle store-welcome-close" aria-label="Close store selector">
                <SiteIcon name="close" />
              </button>
              <StoreWelcome onSelectStore={handleSelectStore} onBrowse={closeMenu} />
            </>
          ) : isDeliveryOpen ? (
            <div className="delivery-dialog-header">
              <div className="delivery-dialog-topline">
                <span className="delivery-dialog-kicker"><SiteIcon name="delivery" />Prime, to your door</span>
                <button ref={mobileMenuCloseButtonRef} type="button" onClick={closeMenu} className="delivery-dialog-close" aria-label="Close delivery options">
                  <SiteIcon name="close" />
                </button>
              </div>
              <h2 id="mobile-menu-title">Tacos, <em>delivered.</em></h2>
              <p id="delivery-description">{deliveryLocation ? "Your favorite order. Your favorite delivery service." : "Choose your location, then your delivery service."}</p>
            </div>
          ) : (
            <div className="drawer-heading">
              <h2 id="mobile-menu-title" className="drawer-title">{isOrderOpen ? "Pickup or delivery?" : isLocationPickerOpen ? "Change store" : "Prime Taco Shop"}</h2>
              <button ref={mobileMenuCloseButtonRef} type="button" onClick={closeMenu} className="menu-toggle shrink-0" aria-label={isOrderOpen ? "Close ordering options" : isLocationPickerOpen ? "Close store selector" : "Close menu"}>
                <SiteIcon name="close" />
              </button>
            </div>
          )}

          {isWelcomeOpen ? null : isOrderOpen ? (
            <div className="order-dialog-content">
              <p id="order-description">Choose how you’d like to order from your shop.</p>
              <label htmlFor="order-location">Your location</label>
              <select ref={orderLocationSelectRef} id="order-location" className="brand-input" value={orderLocation?.slug ?? ""} onChange={(event) => {
                const slug = event.target.value;
                setOrderLocationSlug(slug);
                applyShoppingLocation(slug);
              }}>
                <option value="" disabled>Choose a location</option>
                {locations.map((location) => <option key={location.slug} value={location.slug}>{location.name}</option>)}
              </select>
              <div className="order-dialog-choices">
                {orderLocation?.toastUrl ? (
                  <a href={orderLocation.toastUrl} className="brand-btn" aria-label={`Order pickup from ${orderLocation.name}`}>Pickup<SiteIcon name="bag" /></a>
                ) : (
                  <button type="button" className="brand-btn" onClick={() => orderLocationSelectRef.current?.focus()}>Pickup<SiteIcon name="bag" /></button>
                )}
                <button type="button" className="brand-btn-muted" onClick={() => {
                  setDeliveryLocationSlug(orderLocation?.slug ?? "");
                  setActiveDrawer("delivery");
                }} aria-haspopup="dialog" aria-controls="mobile-site-menu">Delivery<SiteIcon name="delivery" /></button>
              </div>
            </div>
          ) : isDeliveryOpen ? (
            <div className="delivery-drawer-content">
              <div className="delivery-store-select">
                <span className="delivery-store-pin"><SiteIcon name="pin" /></span>
                <div className="delivery-store-field">
                  <label htmlFor="delivery-location">Ordering from</label>
                  <select id="delivery-location" value={deliveryLocation?.slug ?? ""} onChange={(event) => {
                    const slug = event.target.value;
                    setDeliveryLocationSlug(slug);
                    applyShoppingLocation(slug);
                  }} className="delivery-location-select">
                    <option value="" disabled>Select a location</option>
                    {locations.map((location) => <option key={location.slug} value={location.slug}>{location.name}</option>)}
                  </select>
                  {deliveryLocation && <p>{deliveryLocation.address}</p>}
                </div>
              </div>
              {deliveryLocation ? (
                <section className="delivery-service-list" aria-labelledby="delivery-services-title">
                  <h3 id="delivery-services-title">Choose your delivery service</h3>
                  <DeliveryLinks location={deliveryLocation} variant="rows" />
                </section>
              ) : (
                <div className="delivery-empty-state">
                  <SiteIcon name="delivery" className="h-8 w-8" />
                  <h3>A few taps from taco time.</h3>
                  <p>Select a shop above to see its delivery options.</p>
                </div>
              )}
              <p className="delivery-drawer-note">You’ll finish your order with your selected service.<span>Availability and fees depend on your address.</span></p>
            </div>
          ) : isLocationPickerOpen ? (
            <>
              <div className="store-switch-summary">
                <p className="eyebrow">Your current store</p>
                <strong>{shoppingLocation?.name}</strong>
                <p id="store-picker-description">Choose another location below.</p>
              </div>
              <StoreLocationSearch onNearestLocation={setNearestStoreSlug} />
              <ul className="store-picker-list" aria-label="Stores">
                {pickerLocations.map((location) => {
                  const isSelected = location.slug === shoppingSlug;

                  return (
                    <li key={location.slug}>
                      <button type="button" onClick={() => handleSelectStore(location.slug)} className="store-picker-card" aria-pressed={isSelected} aria-label={`${isSelected ? "Current store:" : "Switch to"} ${location.name}`} aria-describedby={`store-${location.slug}-status store-${location.slug}-details`}>
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-base font-extrabold">{location.name}</span>
                          <span id={`store-${location.slug}-status`}><LocationOpenBadge slug={location.slug} /></span>
                        </span>
                        <span id={`store-${location.slug}-details`} className="mt-2 block text-neutral-600">
                          <span className="block text-sm">{location.address}</span>
                          <span className="block text-xs">{location.hours}</span>
                        </span>
                        <span className="mt-3 inline-flex items-center gap-2 text-xs font-extrabold text-brand-green">
                          {isSelected ? "Current store" : "Switch to this store"}
                          {!isSelected && <SiteIcon name="arrow" className="h-4 w-4" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <nav aria-label="Site sections" className="drawer-links">
                <a href={menuHref} onClick={closeMenu}>Menu<SiteIcon name="arrow" /></a>
                {links.map((link) => (
                    <Link key={link.href} href={link.href} prefetch={false} aria-current={isLinkActive(link.href) ? "page" : undefined} onClick={closeMenu}>
                    {link.label}<SiteIcon name="arrow" />
                  </Link>
                ))}
              </nav>

              <section className="drawer-location" aria-label="Your location and ordering">
                <p className="eyebrow">Your location</p>
                <button type="button" onClick={openLocationPicker} className="drawer-store-button" aria-haspopup="dialog">
                  <SiteIcon name="pin" />
                  <span>{shoppingLabel}</span>
                  <SiteIcon name="arrow" />
                </button>
                {shoppingLocation && <p className="drawer-store-address">{shoppingLocation.address}</p>}
                {ctaHref === "/order-online" ? (
                  <button type="button" onClick={openOrder} className="brand-btn drawer-order" aria-haspopup="dialog" aria-controls="mobile-site-menu">{ctaLabel}<SiteIcon name="arrow" /></button>
                ) : (
                  <Link href={ctaHref} prefetch={false} onClick={closeMenu} className="brand-btn drawer-order">{ctaLabel}<SiteIcon name="arrow" /></Link>
                )}
              </section>
            </>
          )}
        </aside>
      </div>

      <nav aria-label="Mobile quick actions" className="mobile-bottom-bar is-editorial" inert={isMenuOpen}>
        <button type="button" onClick={openAccessibilitySettings} aria-label="Accessibility options" aria-haspopup="dialog" aria-controls="accessibility-widget-panel"><AccessibilityIcon /><span>Access</span></button>
        <a href={shoppingLocation?.toastUrl ?? "/order-online"} aria-label={shoppingLocation ? `Order pickup from ${shoppingLocation.name}` : "Choose a location for pickup"}><SiteIcon name="bag" /><span>Pickup</span></a>
        <a href={selectedDirectionsUrl ?? (isEditorial ? "/#locations" : "/locations")} aria-label={shoppingLocation ? `Map and directions to ${shoppingLocation.name}` : "Map and directions to our locations"} target={selectedDirectionsUrl ? "_blank" : undefined} rel={selectedDirectionsUrl ? "noopener noreferrer" : undefined}><SiteIcon name="pin" /><span>Map</span></a>
        <a href={`tel:${shoppingLocation?.phone ?? site.phone}`} aria-label={shoppingLocation?.phone ? `Call ${shoppingLocation.name}` : "Call Prime Taco Shop"}><SiteIcon name="phone" /><span>Call</span></a>
        <button type="button" onClick={() => {
          setDeliveryLocationSlug("");
          setActiveDrawer("delivery");
        }} className="is-featured" aria-haspopup="dialog" aria-controls="mobile-site-menu" aria-expanded={isDeliveryOpen}><SiteIcon name="delivery" /><span>Delivery</span></button>
      </nav>
    </>
  );
}
