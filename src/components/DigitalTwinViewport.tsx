"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Truck, Rotate3d, Wrench, Activity } from "lucide-react";

interface TelemetryNode {
  id: string;
  name: string;
  position: [number, number, number];
  status: "nominal" | "service_due" | "repaired";
  repairCostKES: string;
  description: string;
  inspectionDate: string;
  inspector: string;
}

const TELEMETRY_NODES: TelemetryNode[] = [
  {
    id: "axle-loadcell",
    name: "Tandem Axle Strain Load Cell",
    position: [0, 0.4, -2.5],
    status: "nominal",
    repairCostKES: "KSh 18,500",
    description: "Digital piezoelectric load-cell measuring axle group weight up to 26,000 kg with ±0.15% margin.",
    inspectionDate: "2026-11-04",
    inspector: "Walshwade Chokwe (Certified Metrology)",
  },
  {
    id: "differential",
    name: "Rear Differential & Gearbox Unit",
    position: [0, 0.5, 0],
    status: "repaired",
    repairCostKES: "KSh 42,000",
    description: "Replaced heavy-duty pinion oil seal and replenished 85W-140 synthetic gear lubricant.",
    inspectionDate: "2026-10-28",
    inspector: "Lead Fleet Technician",
  },
  {
    id: "air-brake",
    name: "Pneumatic Dual-Circuit Brake Chamber",
    position: [1.2, 0.6, 2],
    status: "nominal",
    repairCostKES: "KSh 12,000",
    description: "Pressure threshold verified at 8.5 bar. NTSA roadworthiness compliance verified.",
    inspectionDate: "2026-11-02",
    inspector: "Weighbridge Inspection Team",
  },
];

export function DigitalTwinViewport() {
  const mountRef = useRef<HTMLDivElement>(null);
  const nodes = TELEMETRY_NODES;
  const [selectedNode, setSelectedNode] = useState<TelemetryNode | null>(TELEMETRY_NODES[0]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(8, 6, 8);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      container.innerHTML =
        '<p class="px-4 text-center text-xs font-mono text-slate-400">3D WebGL preview unavailable in this browser — telemetry inspection cards remain interactive.</p>';
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 3, 50);
    pointLight.position.set(5, 8, 5);
    scene.add(pointLight);

    // Digital Twin Model (Chassis Wireframe + Geometry)
    const vehicleGroup = new THREE.Group();
    scene.add(vehicleGroup);

    // Main Chassis Body (Semi-transparent HUD material)
    const chassisGeo = new THREE.BoxGeometry(2.4, 1.2, 6.5);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      wireframe: true,
      roughness: 0.2,
      metalness: 0.8,
    });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    chassis.position.y = 1.0;
    vehicleGroup.add(chassis);

    // Cab
    const cabGeo = new THREE.BoxGeometry(2.3, 1.6, 2.2);
    const cabMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.3,
      metalness: 0.7,
    });
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(0, 1.8, 2.0);
    vehicleGroup.add(cab);

    // Wheels (6 wheels for heavy commercial truck)
    const wheelGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });

    const wheelPositions = [
      [-1.3, 0.6, 2.0], [1.3, 0.6, 2.0],
      [-1.3, 0.6, -1.2], [1.3, 0.6, -1.2],
      [-1.3, 0.6, -2.5], [1.3, 0.6, -2.5],
    ];

    wheelPositions.forEach(([x, y, z]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(x, y, z);
      vehicleGroup.add(wheel);
    });

    // Interactive Glowing Hotspots
    TELEMETRY_NODES.forEach((n) => {
      const nodeGeo = new THREE.SphereGeometry(0.3, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: n.status === "nominal" ? 0x10b981 : 0x06b6d4,
        emissive: n.status === "nominal" ? 0x10b981 : 0x06b6d4,
        emissiveIntensity: 0.8,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(n.position[0], n.position[1] + 0.6, n.position[2]);
      vehicleGroup.add(nodeMesh);
    });

    // Ground plane
    const grid = new THREE.GridHelper(16, 16, 0x0284c7, 0x1e293b);
    grid.position.y = 0;
    scene.add(grid);

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      vehicleGroup.rotation.y += 0.004;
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
  }, []);

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-800/60 text-teal-400">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Fleet_3D: Industrial Vehicle Digital Twin & Telemetry
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Real-Time Axle Metrology, Mechanical History & NTSA Verification
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/80 px-3 py-1.5 rounded-xl border border-cyan-800/60">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>CAN-BUS TELEMETRY LIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-6 items-center">
        {/* 3D Viewport */}
        <div className="lg:col-span-7 relative rounded-xl bg-slate-950/90 border border-slate-800 overflow-hidden">
          <div ref={mountRef} className="w-full h-[320px] flex items-center justify-center cursor-grab" />
          <div className="absolute top-3 left-3 flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 backdrop-blur-md">
            <Rotate3d className="w-3.5 h-3.5 text-teal-400 animate-spin" />
            <span>INTERACTIVE WIREFRAME VIEWPORT</span>
          </div>
        </div>

        {/* Node Telemetry Inspector */}
        <div className="lg:col-span-5 space-y-3">
          <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
            Select Inspected Component:
          </label>
          <div className="space-y-2">
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-slate-800 border-teal-500/80 shadow-md"
                      : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-white">{node.name}</span>
                    <span className="font-mono text-emerald-400 font-bold">{node.repairCostKES}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{node.description}</div>
                </button>
              );
            })}
          </div>

          {/* Active Component Details Card */}
          {selectedNode && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-cyan-400" />
                  {selectedNode.name}
                </span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                  {selectedNode.status.toUpperCase()}
                </span>
              </div>
              <p className="text-slate-400 leading-relaxed">{selectedNode.description}</p>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                <span>Inspector: <strong className="text-slate-300">{selectedNode.inspector}</strong></span>
                <span>Date: <strong className="text-cyan-400">{selectedNode.inspectionDate}</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
