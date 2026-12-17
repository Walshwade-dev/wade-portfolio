"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BarChart3, Rotate3d } from "lucide-react";

interface CorridorData {
  corridor: string;
  dailyTrucks: number;
  complianceRate: number;
  overloadIncidents: number;
  revenueKES: string;
  color: number;
}

const CORRIDOR_DATA: CorridorData[] = [
  {
    corridor: "Juja (Thika-Bound)",
    dailyTrucks: 7420,
    complianceRate: 98.4,
    overloadIncidents: 118,
    revenueKES: "KSh 2,450,000",
    color: 0x06b6d4, // Cyan
  },
  {
    corridor: "Kanyonyo (Mwingi-Bound)",
    dailyTrucks: 4980,
    complianceRate: 97.1,
    overloadIncidents: 144,
    revenueKES: "KSh 1,620,000",
    color: 0x8b5cf6, // Violet / Indigo
  },
  {
    corridor: "Athi River (Mombasa Rd)",
    dailyTrucks: 8910,
    complianceRate: 99.1,
    overloadIncidents: 80,
    revenueKES: "KSh 3,890,000",
    color: 0x10b981, // Emerald
  },
  {
    corridor: "Gilgil (Nakuru Corridor)",
    dailyTrucks: 6240,
    complianceRate: 96.8,
    overloadIncidents: 200,
    revenueKES: "KSh 2,150,000",
    color: 0xf59e0b, // Amber
  },
];

export function CrystalPrismChart() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [metric, setMetric] = useState<"traffic" | "compliance" | "overloads">("traffic");
  const [activeCorridor, setActiveCorridor] = useState<string>("Juja (Thika-Bound)");

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(14, 18, 22);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      container.innerHTML =
        '<p class="px-4 text-center text-xs font-mono text-slate-400">3D WebGL preview unavailable in this browser — corridor metrics remain interactive below.</p>';
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Ambient and directional lighting for crystal refractive effect
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.5);
    dirLight1.position.set(10, 20, 15);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 2.0);
    dirLight2.position.set(-10, 10, -10);
    scene.add(dirLight2);

    // Group for crystal prisms
    const prismGroup = new THREE.Group();
    scene.add(prismGroup);

    // Floor grid
    const grid = new THREE.GridHelper(24, 12, 0x334155, 0x1e293b);
    grid.position.y = -0.1;
    scene.add(grid);

    // Create 3D Hexagonal Prism Bars
    const prisms: THREE.Mesh[] = [];

    CORRIDOR_DATA.forEach((item, index) => {
      // Calculate height based on metric
      let valRatio = 0.5;
      if (metric === "traffic") {
        valRatio = item.dailyTrucks / 10000;
      } else if (metric === "compliance") {
        valRatio = (item.complianceRate - 90) / 10;
      } else {
        valRatio = item.overloadIncidents / 250;
      }

      const barHeight = Math.max(1.5, valRatio * 12);
      // Hexagonal cylinder geometry (6 radial segments)
      const geometry = new THREE.CylinderGeometry(1.4, 1.4, barHeight, 6);
      geometry.translate(0, barHeight / 2, 0);

      // Glass / crystal material with translucency and specular shine
      const material = new THREE.MeshPhysicalMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0.25,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.6,
        ior: 1.5,
        transparent: true,
        opacity: 0.85,
      });

      const mesh = new THREE.Mesh(geometry, material);
      const xOffset = (index - 1.5) * 4.5;
      mesh.position.set(xOffset, 0, 0);
      mesh.userData = { corridor: item.corridor };

      prismGroup.add(mesh);
      prisms.push(mesh);
    });

    let animationId: number;
    let rotationAngle = 0;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      rotationAngle += 0.005;
      prismGroup.rotation.y = Math.sin(rotationAngle) * 0.2;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      if (container && renderer.domElement) {
        container.innerHTML = "";
      }
      renderer.dispose();
    };
  }, [metric]);

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Weighbridge 3D Crystal Prism Analytics
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Report-Compiler Engine (Juja & Kanyonyo Corridors Telemetry)
            </p>
          </div>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setMetric("traffic")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === "traffic"
                ? "bg-cyan-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Daily Traffic
          </button>
          <button
            onClick={() => setMetric("compliance")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === "compliance"
                ? "bg-indigo-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Compliance %
          </button>
          <button
            onClick={() => setMetric("overloads")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === "overloads"
                ? "bg-amber-600 text-white font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Overloads
          </button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative my-4 rounded-xl bg-slate-950/80 border border-slate-800/80 overflow-hidden">
        <div
          ref={mountRef}
          className="w-full h-[300px] flex items-center justify-center cursor-grab active:cursor-grabbing"
        />

        <div className="absolute top-3 left-3 flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 backdrop-blur-md">
          <Rotate3d className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          <span>REAL-TIME 3D HEXAGONAL PRISMS</span>
        </div>

        <div className="absolute bottom-3 right-3 text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 backdrop-blur-md">
          <span>Active Metric: <strong className="text-white uppercase">{metric}</strong></span>
        </div>
      </div>

      {/* Corridors Data Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {CORRIDOR_DATA.map((c) => (
          <div
            key={c.corridor}
            onClick={() => setActiveCorridor(c.corridor)}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              activeCorridor === c.corridor
                ? "bg-slate-800/90 border-cyan-500/80 shadow-md"
                : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="font-semibold text-white truncate">{c.corridor}</span>
              <span className="text-emerald-400 font-bold">{c.complianceRate}%</span>
            </div>
            <div className="flex items-baseline justify-between text-xs text-slate-400 font-mono mt-1">
              <span>Volume: <strong className="text-cyan-300">{c.dailyTrucks.toLocaleString()}</strong></span>
              <span>Overloads: <strong className="text-amber-400">{c.overloadIncidents}</strong></span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 mt-1">
              Revenue: <span className="text-slate-300 font-semibold">{c.revenueKES}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
