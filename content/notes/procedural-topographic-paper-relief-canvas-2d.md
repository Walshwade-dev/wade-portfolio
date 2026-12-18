---
title: "Procedural Topographic Paper Relief in High-DPI Canvas 2D"
date: "2026-12-18"
category: "Frontend & Craft"
tags: ["canvas", "typescript", "geometry", "ui-engineering"]
summary: "How domain-warped fBm, Marching Squares contour slicing, and offscreen source-atop inverse masks recreate layered architectural paper-cut typography at 60fps without WebGL."
published: true
linkedinHook: "You don't always need a 3D WebGL bundle to render tactile architectural depth—procedural geometry and Canvas 2D shadow optics get you there in zero dependencies."
---

## Context / Problem

Architectural paper reliefs achieve their visual weight from three physical details: continuous terrain contours flowing behind crisp stencil cutouts, subtle elevation-graded ambient occlusion, and crisp directional catchlights on every cut cardstock edge. Reaching for Three.js or heavy shaders for a portfolio monogram introduces bundle weight and WebGL context risk when a high-DPI 2D pipeline can render razor-sharp vector letterforms cleanly.

## Pattern & Takeaways

1. **Continuous Terrain Across Disconnected Cavities** — Sample a deterministic 2D domain-warped fBm field across the entire wordmark bounding box, extract 16 elevation loops with Marching Squares, smooth them with Chaikin subdivision, and clip once to the `evenodd` stencil path so ridges flow naturally across letters.
2. **Raised Counter Islands via Even-Odd Winding** — Combining outer letter silhouettes and inner counter islands inside one `Path2D` with `evenodd` fill lets the top sheet stay raised inside counters (`D`) while casting authentic overhang shadows into the cavity below.
3. **True Interior-Only Shallow Debossing** — Standard `shadowBlur` casts outward; tinting an inverted glyph mask and compositing with `source-atop` produces clean recessed shadows along top-left lips and sunlit catchlights along bottom-right edges.

```typescript
// Extract 16 continuous elevation strata and clip cleanly inside stencil cavities
ctx.save();
ctx.clip(wadeCavityPath, "evenodd");
for (let i = 0; i < strata.length; i++) {
  ctx.shadowOffsetX = lightX * 2.6 * scale;
  ctx.shadowOffsetY = lightY * 2.6 * scale;
  ctx.fillStyle = strataFill(palette, i);
  ctx.fill(strata[i]);
}
ctx.restore();
```

## Key Takeaway

> Treating typography as a physical elevation field—separating stencil geometry, continuous terrain strata, and directional light optics—delivers tactile depth with minimal runtime complexity and zero GPU context fragility.
