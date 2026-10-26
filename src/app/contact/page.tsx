// src/app/contact/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Hotel staff WhatsApp number, international format, no + or spaces
const HOTEL_WHATSAPP_NUMBER = "0244947044";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const canSend = name.trim() && email.trim() && message.trim();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSend) return;

    const text = [
      "New message from a The Birym Valley Lodge website visitor",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      message,
    ].join("\n");

    const url = `https://wa.me/${HOTEL_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  return (
    <>
      <NavBar />

      <section className="relative flex h-[32vh] min-h-[220px] w-full items-end overflow-hidden sm:h-[38vh]">
        <Image
          src="/IMG_7867.PNG"
          alt="Birym Valley Lodge"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
        <div className="relative z-10 px-6 pb-10 sm:px-10 lg:px-16">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-white/80">
            Get in touch
          </span>
          <h1 className="font-display mt-2 text-3xl text-white sm:text-5xl">
            Contact us
          </h1>
        </div>
      </section>

      <main
        id="contact"
        className="mx-auto max-w-2xl px-6 py-16 pb-32 sm:px-10 sm:py-20"
      >
        <p className="font-body mb-10 text-sm text-stone-500">
          Send us a message and it'll open directly in WhatsApp, ready to
          send to our front desk.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <Label
              htmlFor="name"
              className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
            >
              Full name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-12 rounded-none border-stone-300 focus-visible:ring-stone-900"
            />
          </div>

          <div>
            <Label
              htmlFor="email"
              className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-none border-stone-300 focus-visible:ring-stone-900"
            />
          </div>

          <div>
            <Label
              htmlFor="message"
              className="font-body mb-2 block text-xs uppercase tracking-[0.15em] text-stone-500"
            >
              Message
            </Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={6}
              className="rounded-none border-stone-300 focus-visible:ring-stone-900"
            />
          </div>

          <Button
            type="submit"
            disabled={!canSend}
            className="rounded-none bg-stone-900 py-6 font-body text-xs uppercase tracking-[0.25em] text-white hover:bg-stone-700 disabled:opacity-40"
          >
            Send via WhatsApp
          </Button>
        </form>
      </main>

      <SiteFooter />
    </>
  );
}