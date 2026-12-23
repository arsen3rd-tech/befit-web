# CLAUDE.md — BeFit Web

Instructions for working on the BeFit fitness center website. The product requirements live in [SPEC.md](SPEC.md), which is the single source of truth. Read it before starting any work.

## Working rules

1. **Keep the spec current.** Every change that adds or alters behavior, design or scope is reflected in `SPEC.md` in the same step, with a changelog entry and version bump.
2. **Plan before large tasks.** Refine the approach, weigh the alternatives and settle the decision before writing code.
3. **Polish everything.** Finish each task to production quality before moving to the next.
4. **Ask when unsure.** If something is ambiguous or needs permission, ask. This includes downloading assets, adding paid services and publishing anything.
5. **Never invent business facts.** Use clearly marked placeholders (see SPEC §4).
6. **No AI-generated media.** Follow the asset rules in SPEC §6 and record every third-party asset in `CREDITS.md`.
7. **Stay inside the project folder** (`~/Desktop/BeFit Web`).

## Workflow

Work through the phases in order. A phase is complete only when its exit criteria are met.

### Phase 1: Context building
- Review the spec and resolve or record open questions (SPEC §10).
- Confirm the tech stack and set up the project.
- Identify licensed sources for models, textures, photos and fonts.

**Exit:** the project runs locally; stack and asset sources are recorded in the spec.

### Phase 2: Design building
- Finalize palette, typography, spacing and grid.
- Design the logo and its variants.
- Lay out every page for mobile and desktop.
- Refine the scroll storyboard.

**Exit:** static, responsive pages with final styling; design approved by the owner.

### Phase 3: Animation development
- Build the 3D scene, lighting and materials.
- Implement scroll-driven motion and transitions, one section at a time.
- Add reduced-motion and no-WebGL fallbacks.

**Exit:** the storyboard plays smoothly in both scroll directions and meets the frame-rate targets.

### Phase 4: Filling every gap
- Complete content, states (loading, error, empty, hover, focus) and the 404 page.
- Add metadata, favicon, social preview and `CREDITS.md`.

**Exit:** no unfinished screens or unmarked placeholders.

### Phase 5: Testing and fixing
- Run type checks and a production build.
- Test in a browser at mobile, tablet and desktop widths.
- Check links, console errors, keyboard navigation, accessibility and performance.
- Fix every issue found and retest.

**Exit:** all acceptance criteria in SPEC §9 pass.

## Reporting

At the end of each phase, summarize what was done, how it was verified, what remains open and what decision is needed from the owner. Say plainly if something was not tested.

## Code conventions

- TypeScript in strict mode.
- Small, focused modules; one per 3D scene.
- Design values as CSS custom properties.
- Styles are linked from `partials/early.html` through `src/styles/main.css`. Never import CSS from scripts: it makes unstyled pages flash.
- Content in semantic HTML, separate from the 3D layer.
- Shared header, footer and logo mark live in `partials/`, included with `<!--@name-->`.
- Business details live in `business.json` and reach pages as `{{name}}` through `site/content.ts`. Never type them into a page.
- Models in `src/three/models/` animate only their own parts; `experience.ts` owns position, turning and transitions.

## Commands

Requires Node.js 22.12 or newer. A project-local copy (26.15.1) is in `.tools/node` and is not on the system PATH. Run this from the project folder first:

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
```

| Task | Command |
| --- | --- |
| Install | `npm install` |
| Develop | `npm run dev` |
| Type check | `npm run typecheck` |
| Production build | `npm run build` |
| Preview the build | `npm run preview` |
