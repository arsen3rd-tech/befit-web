# BeFit — Product Specification

| Field | Value |
| --- | --- |
| Product | BeFit, a marketing website for a fitness center |
| Version | 0.7.0 |
| Status | Online with placeholder details. Still open: real business details, and a check on real phones and other browsers |
| Last updated | 2026-12-23 |
| Project folder | `~/Desktop/BeFit Web` |

---

## 1. Overview

BeFit is a website that advertises a fitness center. Its distinguishing feature is an immersive 3D front end: as the visitor scrolls, 3D objects slide through the scene and cinematic transitions carry them from one section to the next.

### 1.1 Goals

- Present the fitness center as premium, modern and energetic.
- Explain who BeFit is, what it offers and where to find it.
- Encourage visitors to make contact.
- Make scrolling itself memorable without getting in the way of the content.

### 1.2 Target audience

Prospective members who are comparing local fitness centers, on both mobile and desktop.

## 2. Visual identity

### 2.1 Design principles

- **Elegant and minimalistic.** Generous space, few elements, clear hierarchy.
- **Dark and focused.** Black base with a soft salad-green accent.
- **Content first.** 3D supports the message and never hides it.

### 2.2 Color palette

| Token | Hex | Use |
| --- | --- | --- |
| `--color-bg` | `#0A0B0A` | Page background |
| `--color-surface` | `#141714` | Cards and panels |
| `--color-accent` | `#A8E063` | Salad green: calls to action, highlights, logo |
| `--color-accent-deep` | `#6FA83A` | Hover and pressed states |
| `--color-text` | `#F4F6F2` | Primary text |
| `--color-text-muted` | `#9BA398` | Secondary text |
| `--color-line` | `#262B25` | Borders and dividers |

### 2.3 Typography

Manrope, self-hosted (see §7.1). Headings are heavy (700 to 800) with tight tracking; sizes scale fluidly with the screen.

### 2.3.1 Layout

Content width up to 76 rem; two columns from 56 rem; collapsible menu below 48 rem. Pill-shaped buttons, 1 rem card corners.

### 2.4 Logo

- An open green weight-plate ring around a white **B**, beside a wordmark **BeFit** drawn in the same single-weight line.
- Files: `public/logo/` (lockup, mark, single color) and `public/favicon.svg`.
- Delivered as vector (SVG), legible from favicon size to full screen.
- Variants: full lockup, mark only, single color.
- Takes part in the scroll-down transition (see §5).

## 3. Information architecture

### 3.1 Pages

| Page | Path | Purpose |
| --- | --- | --- |
| Home | `/` | Scroll-driven 3D story covering all main sections |
| About Us | `/about` | Extended story, values, team and facility |
| Contact Us | `/contact` | Contact details and inquiry form |
| Not found | `/404.html` | Friendly page for broken links |

### 3.2 Home page sections (in order)

1. **Main menu / Hero:** navigation, logo, headline and primary call to action.
2. **About Us:** short introduction, linking to `/about`.
3. **Our Features:** training areas, classes, equipment and nutrition, followed by the protein moment.
4. **Our Location:** address, opening hours and map.
5. **Contact Us:** short call to action, linking to `/contact`.

The navigation is available on every page. A footer repeats the key links and contact details.

## 4. Content

No business facts may be invented. Until the owner supplies them, the following appear as clearly marked placeholders:

- Street address and map coordinates
- Opening hours
- Phone number, email address and social links
- Team members, class list, prices and membership plans

Testimonials, statistics and awards are included only if real ones are supplied.

Details live in one file, `business.json`. Filled entries replace their placeholders everywhere; empty ones stay marked, and the build lists what is missing. `README.md` explains this for a non-technical owner.

### 4.1 Draft copy

Headlines and short descriptions on the site are drafts for the owner to approve. They assume the center offers training areas, classes, equipment and nutrition support; confirm or correct this.

## 5. 3D and motion

### 5.1 Scroll storyboard

One fixed 3D canvas sits behind the content. Each scene occupies the space the layout reserves for it: beside the text on wide screens, below it on narrow screens.

**The space.** The page descends through a dark hall: light frames run along the side walls and fine dust drifts at different depths, all moving with the scroll.

**Turning down.** Scrolling down rolls the front of each object downward; scrolling up rolls it back. The scene also leans slightly toward the mouse.

**Transitions.** A leaving object rolls down and sinks into the dark, then the next one emerges from the dark into its place. Movement is damped, so it stays smooth with a stepped mouse wheel.

| Section | Position | Scene | Transition out |
| --- | --- | --- | --- |
| Hero | Right | 3D logo, emerging from the dark on load | Sinks away; dumbbell emerges |
| About Us | Left | Twelve-sided dumbbell with steel end caps | A giant plate flies out of the dark and past the viewer |
| Our Features | Right, held in place while scrolling | A wheel of gear: barbell, kettlebell, jump rope | Each piece rolls down as the next rolls in from above |
| Protein moment | Right, held in place while scrolling | Lid opens, powder pours, shake rises, lid closes, shaker shakes | Sinks away; map emerges |
| Our Location | Right, in place of the flat map | Stylized city blocks; a marker drops | Sinks away; logo emerges |
| Contact Us | Above the heading | The 3D logo | None |

The About page shows the dumbbell and kettlebell, the Contact page the logo, and the 404 page the kettlebell.

### 5.1.1 Model detail

- Every edge is beveled so it catches light; grips have cut diamond knurling; rubber and cast iron have a fine surface grain.
- Dumbbell: contoured grip, chrome collars, brushed end caps with six screws, weight lettering.
- Barbell: competition-style plates with rims, steel hubs and lettering, locking collars with levers.
- Kettlebell: flared handle, green grip rings, steel weight badge, rubber foot.
- Jump rope: coiled cable, knurled green handles with chrome ends.
- Shaker: ribbed lid, spout and carry loop, measuring scale, wire mixing ball.
- Lighting: photo-studio softboxes with a green edge light, and soft shadows.
- Weight markings on the models are decoration, not a statement about the center's equipment.

### 5.2 Motion rules

- Animation follows scroll position and reverses when scrolling up.
- Native scrolling is never hijacked or blocked.
- Text stays readable during every transition.
- With `prefers-reduced-motion`, show still poses: no idle movement, no transitions, and the protein section is not held in place.
- If WebGL is unavailable or its context is lost, the static design is shown.
- Text blocks and cards below the first screen rise gently into view once; anything already visible at load stays put.
- Moving between pages crossfades in browsers that support it.

## 6. Asset quality

- Picture quality must be ultra high: sharp on high-density displays, physically based materials, realistic lighting.
- **No AI-generated media.** No AI images, video, textures or 3D models.
- Permitted sources: 3D geometry built in code, and human-made models, textures and photographs under a license that allows commercial use (CC0 preferred).
- Every third-party asset is recorded in `CREDITS.md` with its source, author and license.

## 7. Technical approach

| Concern | Choice |
| --- | --- |
| Runtime | Node.js 26 LTS |
| Build tool | Vite 8, multi-page |
| Language | TypeScript 7 (strict), HTML, CSS |
| 3D | Three.js 0.188 (WebGL) |
| Scroll animation | GSAP 3.15 with ScrollTrigger |
| Models | glTF/GLB with Draco or Meshopt compression |
| Textures | KTX2, with AVIF/WebP for photographs |
| Hosting | GitHub Pages, at https://arsen3rd-tech.github.io/befit-web/; every push to `main` publishes automatically |

### 7.1 Asset sources

| Asset | Source |
| --- | --- |
| Gym equipment, shaker, powder and liquid | Built in code (Three.js geometry and materials), no downloads |
| Lighting and reflections | Three.js built-in studio environment; Poly Haven HDRIs (CC0) if more realism is needed |
| Surface textures | Poly Haven (CC0) |
| Typeface | Manrope (SIL OFL 1.1), self-hosted through Fontsource |
| Facility photographs | Owner's photos; otherwise licensed stock, chosen in Phase 2 |

## 8. Quality requirements

### 8.1 Performance

- Text content visible within 2.5 s on a mid-range phone over 4G (LCP).
- Target 60 fps on desktop, at least 30 fps on mobile.
- Pages are never drawn without their styles: the stylesheet is linked in the head and blocks the first paint.
- 3D assets load progressively; lower-detail versions serve weaker devices.

### 8.2 Responsiveness

Layouts work from 360 px to 2560 px wide, in portrait and landscape.

### 8.3 Accessibility

- WCAG 2.2 AA.
- Full keyboard navigation with visible focus.
- All information available as real HTML, not only inside the 3D canvas.

### 8.4 Compatibility and resilience

- Current Chrome, Safari, Firefox and Edge, including iOS and Android.
- If WebGL is unavailable or fails, a static version with full content is shown.

### 8.5 SEO

Unique title and description per page, semantic headings and `robots.txt`. Once `siteUrl` is filled in, the build adds canonical links, the social preview image and `sitemap.xml`; with an address as well, local business structured data.

## 9. Acceptance criteria

- [x] All pages and home sections in §3 exist and are linked.
- [x] Theme and logo follow §2.
- [x] 3D objects and transitions follow scroll in both directions.
- [x] No AI-generated media; `CREDITS.md` is complete.
- [ ] Performance, responsive and accessibility targets in §8 are met. *Met on this Mac; phones and a full WCAG audit outstanding.*
- [x] Reduced-motion and no-WebGL versions work.
- [x] No broken links or console errors.
- [x] No unmarked placeholder content.

### 9.1 QA record, 2026-12-23

Tested in the Claude desktop app's built-in browser (Chromium) on an Apple M1 Pro; final checks used the production build.

| Check | Result |
| --- | --- |
| Type check, production build, package audit | Pass; 0 known vulnerabilities |
| Frame rate, scrolling the whole Home page down and up at 1280 × 800 | 120 fps average; slowest single frame 25 ms |
| Main content visible (LCP), served locally | 0.04 s; 4G and mid-range phone not measured |
| Layout shift (CLS) | 0.0001 |
| Page weight on first visit | About 226 KB compressed |
| Sideways overflow at 320, 360, 768, 1024, 1440 and 2560 px, all pages | None |
| Internal links and section links | All resolve |
| Headings, titles, descriptions, form labels, duplicate ids | Pass |
| Color contrast | Text 6.9:1 or better; field borders 3.1:1 |
| Keyboard: tab order, visible focus, phone menu with Escape | Pass |
| Contact form: empty, wrong email, corrected, valid | Pass |
| Business details, using sample data | Pass, including unsafe text and links |
| Reduced motion, no WebGL, lost WebGL context (simulated) | Pass |

| Fault found | Fix |
| --- | --- |
| Links to a Home section from another page stopped at the top | Space for held scenes is reserved before first paint; the page then settles on its target |
| First-screen text was hidden and shown again on load | Text already on screen is left alone |
| Unstyled HTML flashed when opening a page (reported by the owner) | Styles were loaded by script when running locally; now linked in the head, with the font preloaded. The flat ring motif no longer shows before the 3D either. Rechecked frame by frame on all four pages: 0 unstyled frames |
| Empty gap while the gear changed | Tighter wheel, so pieces overlap |
| Kettlebell poked through its badge; ragged dumbbell screws | Badge moved out; screws remodeled |
| Background lines crossed text; map covered its caption | Lines moved to the margins; map measured without its caption |
| Large plate lettering hidden by the smaller plate | Lettering moved toward the rim; the lower line is still partly covered |

**Not tested:** Safari, Firefox and Edge, real phones, slow connections, screen readers, and sending an email from the form.

## 10. Open questions

| # | Question | Default until answered |
| --- | --- | --- |
| 1 | What are the center's address, hours and contacts? | Marked placeholders |
| 2 | How should the contact form deliver messages? | Opens the visitor's email app once `email` is set in `business.json`; until then it says plainly that nothing was sent. A form service would be needed to send directly |
| 3 | Which language or languages? | English |
| 4 | Is there a custom domain? | GitHub Pages address (https://arsen3rd-tech.github.io/befit-web/) |
| 5 | Are there real photos of the facility? | Licensed stock photography |
| 6 | Is a logo drawn as SVG code by the AI assistant acceptable under the "no AI-generated media" rule? | Yes, as original vector design; otherwise a human designer supplies it |

## 11. Changelog

| Version | Date | Change |
| --- | --- | --- |
| 0.1.0 | 2026-12-23 | Initial specification created from the owner's brief |
| 0.2.0 | 2026-12-23 | Phase 1: confirmed stack, asset sources and typeface; project skeleton written |
| 0.2.1 | 2026-12-23 | Phase 1 complete: project-local Node.js installed, build and dev server verified |
| 0.3.0 | 2026-12-23 | Phase 2: logo, visual system, responsive page layouts, draft copy and detailed storyboard |
| 0.4.0 | 2026-12-23 | Design approved. Phase 3: 3D models in code, scroll choreography, protein section, reduced-motion and no-WebGL fallbacks |
| 0.5.0 | 2026-12-23 | Gear rebuilt in finer detail; studio lighting and shadows; objects turn down with the scroll; 3D hall with light frames and dust; gear showcase held in place |
| 0.6.0 | 2026-12-23 | Smoother transitions through the dark; text reveals and page crossfades; 404 page; `business.json`; working contact form checks and email hand-off; search and sharing data; preview image and touch icon; `README.md` and `Start BeFit.command`; QA and fixes (§9.1) |
| 0.6.1 | 2026-12-23 | Removed the flash of unstyled HTML when opening pages |
| 0.6.2 | 2026-12-23 | Published the source code as a public GitHub repository; setup steps for a fresh copy added to `README.md` |
| 0.7.0 | 2026-12-23 | Put online with GitHub Pages: automatic publishing, links that work in a subfolder, web address set in `business.json` |
