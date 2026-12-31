"use client";
import { useRef } from "react";
import { pointAtMe, pressCursor } from "@/lib/cursorIntent";
import { contact, isSet } from "@/lib/site";
import { setUI } from "@/lib/ui";
import { Footer } from "./Footer";

const links = [
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Instagram", value: contact.instagram, href: contact.instagram },
  { label: "LinkedIn", value: contact.linkedin, href: contact.linkedin },
  { label: "GitHub", value: contact.github, href: contact.github },
];
const pretty = (v: string) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function ContactSection() {
  const list = useRef<HTMLDListElement>(null);

  const connect = () => {
    pressCursor();
    list.current!.focus();
    list.current!.animate?.([{ backgroundColor: "#176bff" }, { backgroundColor: "#176bff00" }], { duration: 1100, easing: "ease-out" });
  };

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="relative z-30 bg-black cinema:pointer-events-none cinema:h-[145svh] cinema:bg-transparent">
      <div className="gutter flex min-h-svh flex-col pb-5 pt-24 cinema:sticky cinema:top-0 cinema:pt-20 cinema:wide:pt-28 cinema:short:pt-16">
        <h2 id="contact-title" className="display t-lg max-w-[9ch] wide:max-w-[11ch]">Have an idea? Let&rsquo;s make it&nbsp;real.</h2>
        <p className="copy mt-5 max-w-[17rem] text-soft wide:mt-8 wide:max-w-[27rem]">
          Whether it&rsquo;s a brand identity, a website or something completely different, let&rsquo;s create something worth remembering.
        </p>
        <div data-cursor-slot aria-hidden className="hidden min-h-[24svh] flex-1 cinema:compact:block" />
        <div className="pointer-events-auto mt-auto flex flex-wrap gap-3 pt-10 cinema:compact:pt-3 wide:mt-9 wide:self-start wide:pt-0">
          <button type="button" className="btn btn-primary whitespace-nowrap compact:flex-1 compact:px-3 compact:text-[0.9375rem]" aria-haspopup="dialog" {...pointAtMe} onClick={() => { pressCursor(); setUI({ brief: true }); }}>
            Start a project
          </button>
          <button type="button" className="btn btn-line whitespace-nowrap compact:flex-1 compact:px-3 compact:text-[0.9375rem]" {...pointAtMe} onClick={connect}>Let&rsquo;s connect</button>
        </div>
        <dl ref={list} tabIndex={-1} aria-label="Contact details" className="pointer-events-auto mt-6 grid grid-cols-2 gap-x-5 gap-y-3 outline-none wide:mt-auto wide:grid-cols-4 wide:gap-x-8">
          {links.map((l) => (
            <div key={l.label} className="min-w-0 border-t border-white/25 pt-2.5">
              <dt className="meta text-muted">{l.label}</dt>
              <dd className="mt-1 truncate text-[0.9375rem]">
                {isSet(l.value) ? (
                  <a href={l.href} {...(l.label === "Email" ? {} : { target: "_blank", rel: "noreferrer" })} className="block truncate py-1 underline-offset-4 hover:underline">{pretty(l.value)}</a>
                ) : (
                  <span className="block py-1 text-soft">{l.value}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <Footer />
      </div>
    </section>
  );
}
