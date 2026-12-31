"use client";
import { useEffect, useRef, useState } from "react";
import { contact, isSet } from "@/lib/site";
import { setUI, useUI } from "@/lib/ui";

const NEEDS = ["Brand identity", "Website", "Social media", "Something else"];

/** Short project brief. Opens the visitor's own email app with everything filled in. */
export function BriefDialog() {
  const open = useUI((s) => s.brief);
  const dialog = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    const d = dialog.current!;
    if (open && !d.open) { setNote(""); d.showModal(); }
  }, [open]);

  const compose = () => {
    const f = new FormData(dialog.current!.querySelector("form")!);
    const needs = f.getAll("need").join(", ") || "Not decided yet";
    return {
      subject: `New project from ${f.get("name")}`,
      body: `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nLooking for: ${needs}\n\n${f.get("message")}`,
    };
  };
  const copy = async () => {
    const m = compose();
    try {
      await navigator.clipboard.writeText(`${m.subject}\n\n${m.body}`);
      return true;
    } catch {
      return false;
    }
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSet(contact.email)) {
      setNote((await copy())
        ? "This site has no email address yet, so nothing was sent. Your brief is copied to the clipboard."
        : "This site has no email address yet, so nothing was sent.");
      return;
    }
    const m = compose();
    location.href = `mailto:${contact.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
    setNote("Your email app should open with the brief filled in. If it doesn't, copy the brief instead.");
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="brief-title"
      onClose={() => setUI({ brief: false })}
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
      className="fixed inset-0 h-dvh w-screen overflow-y-auto bg-black/70 text-white"
    >
      <form onSubmit={submit} className="ml-auto flex min-h-dvh w-full max-w-[36rem] flex-col gap-5 bg-dark p-6 wide:px-10 wide:py-8">
        <div className="flex items-start justify-between gap-6">
          <h2 id="brief-title" className="display text-[clamp(2rem,5vw,3.25rem)]">Start a project</h2>
          <button type="button" className="btn btn-line min-h-11 px-5" onClick={() => dialog.current!.close()}>Close</button>
        </div>
        <label className="mt-2 block"><span className="text-sm text-soft">Your name</span><input className="field" name="name" autoComplete="name" required /></label>
        <label className="block"><span className="text-sm text-soft">Your email</span><input className="field" name="email" type="email" autoComplete="email" required /></label>
        <fieldset>
          <legend className="text-sm text-soft">What do you need?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label key={n} className="cursor-pointer">
                <input type="checkbox" name="need" value={n} className="peer sr-only" />
                <span className="flex min-h-11 items-center border border-white/30 px-4 text-[0.9375rem] transition-colors hover:border-white peer-checked:border-blue peer-checked:bg-blue peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-bright">{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block"><span className="text-sm text-soft">Tell me about it</span><textarea className="field resize-y" name="message" rows={3} required /></label>
        <div className="mt-auto pt-2">
          <p role="status" className="mb-3 min-h-6 text-[0.9375rem] text-soft">{note}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary flex-1">Write the email</button>
            <button type="button" className="btn btn-line" onClick={async () => { if (dialog.current!.querySelector("form")!.reportValidity()) setNote((await copy()) ? "Brief copied." : "Copying was blocked by the browser."); }}>Copy brief</button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
