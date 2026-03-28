# µLearn FISAT Nexus

## Current State
A full-stack Vite + React + Motoko SPA with:
- `BootSequence.tsx` — terminal loading screen with circular shutter wipe
- `CustomCursor.tsx` — basic ring + dot cursor with hover state toggle
- `NeuralBackground.tsx` — canvas particle/connection neural network
- `HeroSection.tsx` — split-text headline, magnetic CTA button, marquee ticker, stats bar
- `FISATLedger.tsx` — bento grid with count-up, radar pulser, karma SVG ring
- `InterestMatrix.tsx` — 6 domain tiles with hover-reveal lead + roadmap link
- `ProofOfWorkTerminal.tsx` — VS Code chrome with typewriter code snippets + project tabs
- `ProjectModal.tsx` — glassmorphic modal for project details
- `Footer.tsx` — giant µ watermark, social links, contact button
- `index.css` — OKLCH tokens, Cabinet Grotesk / Geist Mono / Outfit variable fonts, keyframe animations

## Requested Changes (Diff)

### Add
1. **SVG Cursor morphing** — Replace div-based cursor with an SVG element that changes shape (circle → crosshair → brackets) and color (#00FF87 on default, #00D1FF on links, #FFD700 on buttons) based on hovered element type
2. **Magnetic physics** — Global `useMagnet` hook: detect all `[data-magnetic]` elements; within 50px radius apply spring-interpolated transform offset that follows cursor, snapping back on mouseLeave
3. **Scroll-velocity variable font** — In `HeroSection`, track scroll velocity via `useRef` + `requestAnimationFrame`; map velocity to `fontVariationSettings` `wght` (700→900) and `wdth` (90→110) on the "LEARN. BOLDLY." headline
4. **Mouse parallax layers** — In each section background, track mouse position via context; apply `transform: translate(x*0.02, y*0.02)` to the grid layer and `transform: translate(x*0.06, y*0.06)` to the content layer for Z-depth illusion
5. **Glassmorphic bloom cards** — Replace `background: rgba(10,10,10,0.9)` card style with `backdrop-filter: blur(20px)` glass base. On `mousemove` over card, compute mouse position relative to card perimeter and update a `--mouse-x`/`--mouse-y` CSS custom property; use `conic-gradient(from calc(atan2(var(--dy), var(--dx))), ...)` on `::before` pseudo-element for the travelling border glow
6. **Karma particle burst** — In `HeroSection`, add a `<canvas>` overlay behind the "Join the Circle" button. On `mouseenter`, emit 60–80 particles radiating outward as µ-green sparks using `requestAnimationFrame`; particles fade out with opacity decay, all via `transform` + `opacity` only
7. **Hacker terminal stream** — Add a `LiveCodeStream` background layer to `ProofOfWorkTerminal`: a fixed-position canvas behind the VS Code window rendering scrolling green matrix-style characters with variable speeds and opacities; characters are random alphanumeric + code symbols
8. **Animated Lucide icons** — Replace emoji icons in `InterestMatrix` domain tiles with Lucide React icons (Globe, Cpu, Shield, Wifi, Link2, Pen); apply hover CSS animations: Globe rotates, Cpu pulses scale, Shield flashes border, Wifi ripples, Link2 slides, Pen draws
9. **Bento tile full-screen morph** — In `FISATLedger`, add `selectedCard` state; on tile click, use Framer Motion `layoutId` + spring physics to animate the card expanding to cover the viewport; show card detail content; click again or press Escape to collapse back

### Modify
- **`CustomCursor.tsx`** — Rewrite with SVG-based cursor; add shape/color state machine; retain GPU-accelerated `transform`-only positioning via RAF
- **`FISATLedger.tsx`** — Add glassmorphic bloom to all 3 cards; add `layoutId` + click-expand logic with spring animation
- **`InterestMatrix.tsx`** — Swap emoji icons for animated Lucide icons
- **`HeroSection.tsx`** — Add scroll-velocity font-variation effect; add particle burst canvas; apply glass bloom to the stats bar
- **`ProofOfWorkTerminal.tsx`** — Add `LiveCodeStream` canvas background layer
- **`index.css`** — Add keyframes for icon animations (rotate, pulse, ripple, draw), glass bloom `::before` border glow rule, scrolling matrix characters

### Remove
- Nothing removed; all existing functionality preserved

## Implementation Plan
1. Install `lucide-react` if not already present (check `package.json`)
2. Create `src/hooks/useMagnet.ts` — hook that attaches RAF-based magnetic attraction to a ref element within 50px radius
3. Create `src/hooks/useScrollVelocity.ts` — hook tracking scroll delta per frame, returning normalized velocity 0–1
4. Create `src/hooks/useMouseParallax.ts` — hook returning normalized mouse position -1 to 1 relative to viewport
5. Rewrite `CustomCursor.tsx` — SVG cursor with shape/color state machine (3 states: default, link, button); RAF transform positioning
6. Enhance `HeroSection.tsx` — wire `useScrollVelocity` to fontVariationSettings on headline; add `<canvas id="karma-burst">` overlay; `mouseenter` triggers particle burst; apply parallax to grid layer; add `data-magnetic` to all CTA buttons
7. Enhance `FISATLedger.tsx` — glassmorphic bloom cards with `onMouseMove` conic-gradient border glow; add Framer Motion `layoutId` on each card; add `selectedCard` state with portal-rendered expanded overlay; spring config `{ stiffness: 400, damping: 35 }`
8. Enhance `InterestMatrix.tsx` — replace emoji with animated Lucide icons; icon wrapper applies hover CSS class that triggers the relevant animation
9. Enhance `ProofOfWorkTerminal.tsx` — add `LiveCodeStream` canvas component that runs a matrix rain of random chars behind the VS Code window
10. Update `index.css` — add new keyframes + `.icon-rotate`, `.icon-pulse`, `.glass-bloom` classes; add CSS vars for bloom border
11. Apply `data-magnetic` attribute to all nav links and buttons site-wide
12. Validate with typecheck + build
