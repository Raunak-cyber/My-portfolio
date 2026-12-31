import { goTo } from "@/lib/ui";
export function Footer() {
  return (
    <footer className="pointer-events-auto mt-4 flex items-center justify-between text-muted wide:mt-6">
      <p className="meta">RAUNAK® Design meets technology</p>
      <button type="button" className="meta -mr-3 min-h-11 shrink-0 px-3 hover:text-white" onClick={() => goTo("intro")}>Back to top</button>
    </footer>
  );
}
