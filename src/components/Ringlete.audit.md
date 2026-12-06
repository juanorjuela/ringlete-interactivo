# Ringlete main animation – audit and polish plan

## How it works

- **Timeline**: A 60s loop drives two things: (1) an ease-in-out “breathing” value `t` (cosine) for scale, and (2) linear `globalProgress` for rotation. `requestAnimationFrame` updates `timeline` from elapsed time (mod 60s).
- **Sizes**: Each colored layer has a min/max; base size = `min + (max - min) * eased`. Mouse nudge adds a delta (x or y per layer) via `NUDGE_FACTOR` 0.3.
- **Rotation**: Per-layer base rotation (e.g. -180° × globalProgress for pink) plus a nudge term so mouse can speed/slow rotation; direction never reverses.
- **Mouse**: Position normalized to -1..1, lerped (0.08) into `nudge`; only active for `(pointer: fine)`.
- **Render**: Root is `absolute inset-0 z-0 overflow-hidden`. Inside: (1) shadow layer at 50%/50% with `Math.max(logoSize, 600)`; (2) “animated logo group” at `left: 50%`, `top: 12%`, size `logoSize` (max of layer sizes × 2), containing six pinwheel layers (pink → white) with `mixBlendMode: 'difference'` except white (`normal`).

## Audit checklist – what was checked

| Item | Finding |
|------|--------|
| **Position and containment** | Logo group is at 50% / 12% with `translate(-50%, -50%)`; root has `overflow-hidden`. Centering is correct; clipping is acceptable for the animation. |
| **Fixed background vs per-section** | Animation was only in HOME section; plan requires a single global fixed layer so it does not scroll and can scale with scroll. **Decision: move to fixed layer** (implemented in App). |
| **Shadow layer** | Shadow at 50%/50%, logo group at 12%; glow is viewport-centered while pinwheels are higher. Acceptable; optional polish: align shadow vertical position with logo group (e.g. 12%) for tighter coupling. |
| **Mouse behavior** | Desktop-only; touch gets breathing + rotation only. Intentional; no change unless touch/gyro is desired later. |
| **Performance** | Two rAF loops (timeline + nudge lerp). Could merge into one loop; current approach is fine unless profiling shows cost. |
| **Constants** | `ANIMATION_DURATION`, `NUDGE_FACTOR`, and per-layer min/max/rotation are hardcoded. Extract to a small config object for easier tuning if needed. |
| **Accessibility** | No `prefers-reduced-motion` check. Optional: respect it (e.g. pause or slow animation). |
| **Visual bugs** | White layer fixed at 300px; stacking and blend modes are consistent. No known bugs at normal zoom/DPR. |

## Polish items (prioritized)

1. **Done – Fixed layer**: Ringlete moved to a fixed full-viewport layer in App so it is always in the background and does not scroll.
2. **Done – Scroll-linked scale**: Scale from 100% (top) to 300% (bottom) with transform-origin 50% 12%.
3. **Optional – Single rAF loop**: Merge timeline and nudge updates into one `requestAnimationFrame` callback to reduce re-renders.
4. **Optional – Layer config**: Extract per-layer min/max and rotation ranges into a config object (e.g. `LAYER_CONFIG`) for easier tuning.
5. **Optional – Shadow alignment**: Position shadow at 12% vertical to match logo group, or keep centered for a broader glow.
6. **Optional – prefers-reduced-motion**: If `prefers-reduced-motion: reduce`, disable or significantly slow timeline and nudge.
