import gsap from "gsap";

/** How the interface talks to the 3D cursor without importing any 3D code. */
export const cursorIntent = {
  /** Element the cursor should turn towards (a hovered button). */
  pointAt: null as Element | null,
  /** Physical "click": dips towards the page and springs back. */
  press: 0,
};
export function pressCursor() {
  gsap.killTweensOf(cursorIntent, "press");
  gsap.fromTo(cursorIntent, { press: 0 }, { press: 1, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" });
}
/** Spread onto a control to make the cursor turn towards it on hover or focus. */
export const pointAtMe = {
  onPointerEnter: (e: React.PointerEvent) => { cursorIntent.pointAt = e.currentTarget; },
  onPointerLeave: () => { cursorIntent.pointAt = null; },
  onFocus: (e: React.FocusEvent) => { cursorIntent.pointAt = e.currentTarget; },
  onBlur: () => { cursorIntent.pointAt = null; },
};
