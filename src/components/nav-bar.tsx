// src/components/nav-bar.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/#units", label: "Units" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#location", label: "Location" },
  { href: "/contact", label: "Contact" },
  { href: "/catalog", label: "Catalog" },

];

export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // close menu automatically if the viewport grows to desktop size
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 640) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-colors duration-300 ${
        solid ? "bg-white/95 backdrop-blur-sm" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-10 sm:py-5">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={`font-display text-base font-semibold tracking-wide transition-colors sm:text-xl ${
            solid ? "text-stone-900" : "text-white"
          }`}
        >
         The Birym Valley Lodge
        </Link>

        {/* Desktop nav */}
        <nav
          className={`hidden gap-8 font-body text-xs uppercase tracking-[0.2em] sm:flex ${
            scrolled ? "text-stone-700" : "text-white/90"
          }`}
        >
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            render={<Link href="/book" />}
            nativeButton={false}
            className={`hidden rounded-none border px-6 font-body text-xs uppercase tracking-[0.2em] sm:inline-flex ${
              scrolled
                ? "border-stone-900 bg-stone-900 text-white hover:bg-stone-700"
                : "border-white bg-transparent text-white hover:bg-white/10"
            }`}
          >
            Book Now
          </Button>

          {/* Hamburger — mobile only */}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`flex h-9 w-9 items-center justify-center transition-colors sm:hidden ${
              solid ? "text-stone-900" : "text-white"
            }`}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      <div
        className={`overflow-hidden bg-white transition-[max-height] duration-300 ease-in-out sm:hidden ${
          open ? "max-h-96" : "max-h-0"
        }`}
      >
        <nav className="flex flex-col gap-1 px-4 pt-2 pb-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="font-body border-b border-stone-100 py-4 text-sm uppercase tracking-[0.15em] text-stone-800"
            >
              {link.label}
            </Link>
          ))}
          <Button
            render={<Link href="/book" onClick={() => setOpen(false)} />}
            nativeButton={false}
            className="mt-4 rounded-none bg-stone-900 py-6 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
          >
            Book Now
          </Button>
   
        </nav>
      </div>
    </header>
  );
}