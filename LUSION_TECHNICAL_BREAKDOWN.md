# SABIS Immersive Dashboard: Lusion-Informed Technical Breakdown

## What is verified versus inferred

Lusion’s public material describes a studio practice built around real-time 3D visual storytelling and interactive web experiences. Its public WebGL Scroll Sync demo explicitly demonstrates synchronizing a WebGL visual with DOM elements. The 2019 public case study explains a hybrid production approach: some high-cost simulations were precomputed and compressed, while runtime shaders, cursor-driven lighting, camera motion, and selective real-time distortion supplied interaction. This report uses those public patterns as architectural references; it does **not** claim access to Lusion’s private source code or reproduce proprietary assets.

The supplied extension already had a pinned scroll stage, subject-specific Canvas2D animations, and the real 70/30 periodic/AMS calculation path. The implementation below upgrades the stage without changing the data parser or calculation functions.

## Architectural mapping

### 1. Scroll and inertia

The browser remains the source of truth for `window.scrollY`, so keyboard navigation, native anchors, screen readers, and the host site’s scroll behavior are not broken. `SmoothScrollState` samples that native position into `target`, then eases a separate `current` value toward it every frame:

```js
current = lerp(current, target, ease);
velocity = current - previous;
```

This is the safe extension equivalent of replacing the visual timeline with a lerped position. It gives the renderer a stable, heavy-feeling timeline and a measured per-frame velocity without taking control of the page’s actual scrolling. The engine also derives the pinned-stage progress from the real track and viewport rectangles, so the cinematic stage continues to work when the host page layout changes.

### 2. Procedural distortion and mesh-like motion

The extension uses a high-performance Canvas2D field rather than importing Three.js or a remote library. `ProceduralStageRenderer` draws a radial energy field, a warped line grid, animated ribbon arcs, and deterministic particles. The distortion amount is driven by pointer position and the absolute eased scroll velocity. This is the same control architecture normally passed to shader uniforms such as `uTime`, `uScrollVelocity`, `uPointer`, and `uProgress`; the Canvas2D version is appropriate here because a content script must remain self-contained and the existing product already uses Canvas2D.

The implementation is intentionally deterministic per particle seed, avoids allocating arrays inside the inner render loops, caps device-pixel ratio at 2, and redraws only while the stage is visible. The frame loop is scheduled with `requestAnimationFrame`, whose callback is tied to the browser’s repaint cadence and receives a timestamp used for time-based motion.

### 3. Parallax depth layers

The pinned viewport, stage content, hero frame, editorial copy, and subject cards form separate spatial layers. CSS establishes `perspective` and `transform-style: preserve-3d`; JavaScript updates only compositor-friendly transforms and CSS custom properties. The hero receives bounded `translate3d`, `scale`, `rotateX`, and `rotateY` values. Cards receive a small depth offset based on their position in the viewport, their index, pointer position, and scroll velocity. All values are deliberately bounded to avoid disorienting movement and layout reflow.

### 4. System-wide integration

`content.js` still owns scraping and calculation. The only integration change is that `initLusionInteractiveStage()` constructs `window.SabisCinematicEngine` after the existing dashboard markup is inserted. Existing subject modals and subject-specific animation canvases remain intact. Route changes and reinjection destroy the old engine so no stale animation loops or event listeners survive.

The result is an infinite-scroll-feeling exhibition treatment over the real dashboard data: the page still grows with the number of real courses, while each viewport section exposes a continuous, scroll-scrubbed visual state.

## Files added or changed

- `lib/cinematicEngine.js` — modular `SmoothScrollState`, `ProceduralStageRenderer`, and `CinematicDashboardEngine` classes.
- `content.js` — loads and destroys the engine and replaces the old stage-specific scroll listener/render loop.
- `style.css` — adds the 3D scene graph, compositor-friendly card depth variables, and reduced-motion behavior.
- `manifest.json` — loads the new module before `content.js`.

## Runtime sequence

1. The existing parser reads the live SABIS report table and fetches AMS marks through the existing iframe path.
2. The existing `calculateWeighted()` function computes each subject’s 70/30 result.
3. The dashboard renders the same subjects, percentages, formulas, and course metadata.
4. The cinematic engine samples native scroll and pointer input.
5. Each animation frame eases scroll state, calculates pinned-stage progress, updates DOM transforms, and renders the procedural canvas.
6. When the dashboard leaves the viewport, the engine stops drawing the expensive visual portion while retaining its lightweight frame scheduler.
7. When the route changes or the dashboard is replaced, `destroy()` removes listeners, observers, and animation frames.

## Production notes

This is a no-build browser-extension module and does not require a CDN, npm package, import map, or remote asset. That is important for a Manifest V3 content script: it avoids host-page dependency conflicts and keeps the extension functional when the host site’s CSP changes.

The main performance controls are the 2x device-pixel-ratio cap, bounded particle count, no per-frame particle-array creation, `contain: layout paint` on the stage viewport, compositor-only DOM transforms, and `prefers-reduced-motion` support. A future Three.js/WebGL version can preserve the same public interface by replacing `ProceduralStageRenderer.render()` with a shader-backed renderer and mapping the current values to shader uniforms.

## References

[1]: https://lusion.co/ "Lusion official studio site"
[2]: https://webgl-scroll-sync.lusion.co/ "Lusion WebGL Scroll Sync demo"
[3]: https://www.awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html "Awwwards case study: Lusion by Lusion"
[4]: https://threejs.org/docs/ShaderMaterial.html "Three.js ShaderMaterial documentation"
[5]: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame "MDN requestAnimationFrame documentation"
[6]: https://developer.mozilla.org/en-US/docs/Web/CSS/perspective "MDN CSS perspective documentation"
[7]: https://github.com/lusionltd/WebGL-Scroll-Sync "Lusion WebGL Scroll Sync public source repository"

## Long-form exhibition extension

The current release expands the stage to a 320vh desktop exhibition track and a 240vh mobile track. The pinned viewport remains fixed while the eased timeline moves through four authored chapters:

1. **Orientation** — the live term telemetry core and the student’s aggregate signal.
2. **Constellation** — the discipline field, procedural particle network, and subject-card depth.
3. **Momentum** — scroll velocity increases the distortion field and the weighted-performance stage becomes the visual emphasis.
4. **Archive** — the visual language shifts toward rings and history, leading into the real subject cards and modal lineage views.

The chapter rail is a real navigation control. Clicking a chapter uses the native page scroll API to move to that chapter’s position, while the engine continues to ease the visual state. This produces the same kind of long-form narrative rhythm visible on Lusion’s public homepage—hero, editorial statement, featured work, approach, and call-to-action—without copying Lusion’s source, assets, or proprietary scenes.

The public Lusion homepage exposes a persistent canvas-backed visual layer, an explicit “scroll to explore” cue, featured-work sequencing, a studio approach section, and a closing CTA. Its public WebGL Scroll Sync demo states that its purpose is to synchronize WebGL visuals with DOM elements. Those observations informed the chapter rail, the 320vh pinned track, and the renderer/DOM shared progress value in this release.

## Subject-specific scene profiles

The final extension now passes the parsed subject objects into the cinematic engine. Hovering a real subject card switches the shared stage to that subject’s existing registry metadata: accent color and animation type. The renderer then selects a profile motif—rings for geometry/history/globe disciplines, wave trails for language/biology, bars for pulse/sound subjects, node lattices for science/computing networks, and pendulum motion for physics. This follows Lusion’s public hybrid principle of one shared render system with authored visual states, while keeping the extension data-driven and avoiding invented student values or external 3D assets.

## Sandbox and layout correction

The stage composition was corrected after visual review. The hero and editorial copy occupy the upper grid row; the sandbox status hint and chapter rail occupy a dedicated lower row, eliminating the previous overlap. The shared canvas now contains a lightweight spring physics system with 42 nodes, distance-based links, pointer repulsion, boundary bounce, scroll-velocity drift, and click impulses. Users can move the pointer through the stage to bend the field and click to send a burst through nearby nodes. This interaction is additive and remains inside the pinned stage without changing the host page’s native scrolling or the dashboard’s calculation math.

## Parser correction

The engine initialization now receives the parsed `subjects` array explicitly, removing the asynchronous `ReferenceError`. Course parsing also detects parent/header rows and stores a `parentHint` on child components. Registry assignment checks the parent hint before the child label, so rows such as `Practical` and `Short Exams` inherit `Islamic Education` instead of creating a synthetic `General Studies` subject. A focused harness using the supplied row hierarchy produced English, Mathematics, and Islamic Education only, with both child rows correctly nested under Islamic Education.

## v16 local WebGL stack

The extension now bundles Three.js 0.187.0, Lenis 1.3.30, and GSAP 3.15.1 locally for Manifest V3-safe execution. Lenis drives inertial document scroll timing when reduced motion is not requested. `lib/threeStage.js` adds a transparent Three.js shader layer with a procedurally generated icosahedral point field, orbit ring, star lattice, pointer parallax, scroll deformation, and GSAP click pulses. The existing Canvas2D renderer remains active beneath it as a graceful fallback when WebGL is unavailable, and the live parser, 70/30 calculations, subject profiles, chapter rail, and physics sandbox are unchanged.


## v16.1 full-page takeover

After live table parsing and AMS retrieval finish, the content script replaces the document body with the dashboard root. The root is full-bleed and the stage uses explicit CSS grid areas (`hero`, `editorial`, `hint`, `rail`) on both desktop and mobile, preventing editorial text and interaction controls from sharing an implicit grid row.


## v16.2 header protection

The full-bleed stage no longer uses a negative top margin. Only its left and right margins extend to the viewport edges, so the dashboard header remains fully visible and is assigned its own protected stacking layer above the stage.
