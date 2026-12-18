"use client";

import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Mode } from "./ModeToggle";
import { ReliefReferenceDialog } from "./ReliefReferenceDialog";
import {
  LOGICAL_H,
  LOGICAL_W,
  ReliefFinish,
  renderRelief,
} from "@/lib/topographicRelief";

interface WadeWalshReliefProps {
  mode: Mode;
  initialFinish?: ReliefFinish;
  className?: string;
}

const REST_LIGHT_X = 0.72;
const REST_LIGHT_Y = 0.72;

export function WadeWalshRelief({
  mode,
  initialFinish = "obsidian",
  className = "",
}: WadeWalshReliefProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [finish, setFinish] = useState<ReliefFinish>(initialFinish);
  const [isRefOpen, setIsRefOpen] = useState(false);

  // Mutable animation state so pointer tracking incurs zero React re-renders
  const animRef = useRef({
    lightX: REST_LIGHT_X,
    lightY: REST_LIGHT_Y,
    targetLightX: REST_LIGHT_X,
    targetLightY: REST_LIGHT_Y,
    parallaxX: 0,
    parallaxY: 0,
    targetParallaxX: 0,
    targetParallaxY: 0,
    rafId: 0,
    pixelWidth: LOGICAL_W,
    pixelHeight: LOGICAL_H,
  });

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const st = animRef.current;
    renderRelief({
      ctx,
      pixelWidth: st.pixelWidth,
      pixelHeight: st.pixelHeight,
      finish,
      mode,
      lightX: st.lightX,
      lightY: st.lightY,
      parallaxX: st.parallaxX,
      parallaxY: st.parallaxY,
    });
  }, [finish, mode]);

  const scheduleTick = useCallback(() => {
    const st = animRef.current;
    if (st.rafId !== 0) return;

    const step = () => {
      const ease = 0.16;
      const dx = st.targetLightX - st.lightX;
      const dy = st.targetLightY - st.lightY;
      const px = st.targetParallaxX - st.parallaxX;
      const py = st.targetParallaxY - st.parallaxY;

      st.lightX += dx * ease;
      st.lightY += dy * ease;
      st.parallaxX += px * ease;
      st.parallaxY += py * ease;

      drawFrame();

      if (
        Math.abs(dx) > 0.001 ||
        Math.abs(dy) > 0.001 ||
        Math.abs(px) > 0.001 ||
        Math.abs(py) > 0.001
      ) {
        st.rafId = window.requestAnimationFrame(step);
      } else {
        st.lightX = st.targetLightX;
        st.lightY = st.targetLightY;
        st.parallaxX = st.targetParallaxX;
        st.parallaxY = st.targetParallaxY;
        drawFrame();
        st.rafId = 0;
      }
    };

    st.rafId = window.requestAnimationFrame(step);
  }, [drawFrame]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const st = animRef.current;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pw = Math.max(1, Math.round(rect.width * dpr));
      const ph = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      st.pixelWidth = pw;
      st.pixelHeight = ph;
      drawFrame();
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (st.rafId !== 0) {
        window.cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
    };
  }, [drawFrame]);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1..1

    const st = animRef.current;
    // Moving pointer simulates tilting the light source slightly around upper-left studio key
    st.targetLightX = REST_LIGHT_X - nx * 0.28;
    st.targetLightY = REST_LIGHT_Y - ny * 0.28;
    st.targetParallaxX = nx * 1.1;
    st.targetParallaxY = ny * 1.1;
    scheduleTick();
  };

  const handlePointerLeave = () => {
    const st = animRef.current;
    st.targetLightX = REST_LIGHT_X;
    st.targetLightY = REST_LIGHT_Y;
    st.targetParallaxX = 0;
    st.targetParallaxY = 0;
    scheduleTick();
  };

  const isPaper = finish === "paper";
  const isFS = mode === "fullstack";

  return (
    <div className={`w-full ${className}`}>
      <button
        ref={containerRef}
        type="button"
        onClick={() => setIsRefOpen(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label="Inspect architectural reference and craft behind WADE / WALSH relief"
        className={`relative block aspect-[920/388] w-full cursor-pointer overflow-hidden rounded-2xl border text-left transition-all duration-200 ${
          isPaper
            ? "border-white/60 bg-[#e6eaf0] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_36px_-18px_rgba(2,6,23,0.85)] hover:border-white/90"
            : isFS
              ? "border-sky-200/[0.18] bg-[#111c33] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_36px_-18px_rgba(2,6,23,0.92)] hover:border-teal-300/45 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_28px_-10px_rgba(45,212,191,0.5),0_18px_36px_-18px_rgba(2,6,23,0.92)]"
              : "border-sky-200/[0.18] bg-[#111c33] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_36px_-18px_rgba(2,6,23,0.92)] hover:border-sky-300/45 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_28px_-10px_rgba(56,189,248,0.5),0_18px_36px_-18px_rgba(2,6,23,0.92)]"
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full select-none"
        />
      </button>

      <ReliefReferenceDialog
        isOpen={isRefOpen}
        onClose={() => setIsRefOpen(false)}
        mode={mode}
        finish={finish}
        onToggleFinish={() =>
          setFinish((prev) => (prev === "obsidian" ? "paper" : "obsidian"))
        }
      />
    </div>
  );
}
