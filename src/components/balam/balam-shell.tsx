"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { BookingDialog } from "./booking-dialog";
import { SiteHeader, PageNavigation } from "./site-navigation";
import { SiteFooter } from "./site-footer";
import s from "./balam.module.css";

declare global {
  interface Window {
    balamExperience?: {
      mount(root: HTMLElement): Promise<unknown>;
      unmount(root: HTMLElement): void;
    };
  }
}

const BookingContext = createContext<{
  prepare(service?: string): void;
} | null>(null);

export function useBalamBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("Balam booking requires BalamShell");
  return value;
}

export function BalamShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [service, setService] = useState("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingRevision, setBookingRevision] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.type;
    root.dataset.type = "place";
    return () => {
      if (previous) root.dataset.type = previous;
      else delete root.dataset.type;
    };
  }, []);

  useEffect(() => {
    setBookingOpen(false);
  }, [pathname]);

  function prepare(selected = "") {
    setService(selected);
    setBookingRevision(value => value + 1);
    setBookingOpen(true);
  }

  return (
    <BookingContext.Provider value={{ prepare }}>
      <div className={s.page + (isHome ? "" : " " + s.innerPage) + (pathname.startsWith("/servicios/") ? " " + s.serviceDetailPage : "")}>
        <Link className={s.skip} href="#contenido-balam">
          Saltar al contenido
        </Link>
        <SiteHeader onBook={() => prepare()} />
        <PageNavigation />
        {children}
        <SiteFooter />

        <BookingDialog key={bookingRevision} open={bookingOpen} initialService={service} onDismiss={() => setBookingOpen(false)} />

        <Script
          src="/experience.js"
          type="module"
          strategy="afterInteractive"
          onReady={() => {
            window.dispatchEvent(new Event("balam:motion-ready"));
          }}
        />
      </div>
    </BookingContext.Provider>
  );
}
