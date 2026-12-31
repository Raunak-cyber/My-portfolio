# RAUNAK® portfolio

Next.js, React, TypeScript, Tailwind CSS, React Three Fiber, Three.js and GSAP ScrollTrigger.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
```

## Edit it
- `lib/site.ts`: contact links, project text, scope, tools and expertise. Links switch on once a `[YOUR …]` placeholder is replaced.
- `public/work/`: project images. Each project needs `name-720.webp`, `name-1200.webp`, `name-2000.webp` (16:10) and `name-square.webp` (1:1, phones). Keep the file names and they appear everywhere. The "Concept visual" label is in `components/ProjectModal.tsx`; remove it when you add real work.
- `lib/journey.ts`: every cursor pose and scroll timing, for wide screens and for phones.

## Put it online (any static host, including Hostinger)
```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com npm run build
```
In Windows PowerShell: `$env:NEXT_PUBLIC_SITE_URL="https://yourdomain.com"; npm run build`

Upload everything inside `out/` to `public_html`. The address is used for search and link previews.

## How it fits together
- `lib/journey.ts`: ScrollTrigger scrubs one timeline of numbers. The 3D scene and the page both draw from it.
- `lib/cursorGeometry.ts`: sculpts the cursor in code.
- `components/ThreeScene.tsx`, `ChromeCursor`, `LightingEnvironment`, `ProjectGallery`: 3D only.
- Other files in `components/`: interface only.
- Visitors with reduced motion, or without WebGL, get the same content as a normal page.
- `npm run preview` writes the whole site to one file, `preview/raunak-portfolio.html`.
