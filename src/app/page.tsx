"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Mode } from "@/components/ModeToggle";
import { NetopsSimulator } from "@/components/NetopsSimulator";
import { CrystalPrismChart } from "@/components/CrystalPrismChart";
import { WadeAiPlayground } from "@/components/WadeAiPlayground";
import { DigitalTwinViewport } from "@/components/DigitalTwinViewport";
import { ProjectsMatrix } from "@/components/ProjectsMatrix";
import { ContactTerminal } from "@/components/ContactTerminal";
import { BackgroundCanvas } from "@/components/BackgroundCanvas";
import { Play, Sparkles, Terminal, Shield, Cpu, Activity, Truck } from "lucide-react";

export default function Home() {
  const [mode, setMode] = useState<Mode>("fullstack");
  const [activeSandboxTab, setActiveSandboxTab] = useState<
    "netops" | "crystal" | "wadeai" | "digitaltwin"
  >("netops");

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-500">
      {/* 3D Background Particles & Grid */}
      <BackgroundCanvas mode={mode} />

      {/* Top Telemetry & Main Navigation */}
      <Header mode={mode} onModeChange={setMode} />

      {/* Main Content Area */}
      <main className="relative z-10">
        {/* Futuristic Command Center Hero */}
        <Hero mode={mode} />

        {/* Live Interactive Simulators & Digital Twin Section */}
        <section id="interactive-simulators" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>INTERACTIVE ENGINEERING SANDBOXES</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Live Digital Twin & Systems Telemetry
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Click any simulator tab below to interact directly with production algorithms and 3D visualizers.
              </p>
            </div>

            {/* Sandbox Viewport Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-mono">
              <button
                onClick={() => setActiveSandboxTab("netops")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all ${
                  activeSandboxTab === "netops"
                    ? "bg-emerald-600 text-white font-bold shadow-md shadow-emerald-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>NETOPS Quarantine</span>
              </button>

              <button
                onClick={() => setActiveSandboxTab("crystal")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all ${
                  activeSandboxTab === "crystal"
                    ? "bg-cyan-600 text-white font-bold shadow-md shadow-cyan-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>3D Crystal Prisms</span>
              </button>

              <button
                onClick={() => setActiveSandboxTab("wadeai")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all ${
                  activeSandboxTab === "wadeai"
                    ? "bg-purple-600 text-white font-bold shadow-md shadow-purple-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Wade-AI Gatekeeper</span>
              </button>

              <button
                onClick={() => setActiveSandboxTab("digitaltwin")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all ${
                  activeSandboxTab === "digitaltwin"
                    ? "bg-teal-600 text-white font-bold shadow-md shadow-teal-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Fleet_3D Digital Twin</span>
              </button>
            </div>
          </div>

          {/* Active Sandbox Viewport */}
          <div className="transition-all duration-300">
            {activeSandboxTab === "netops" && <NetopsSimulator />}
            {activeSandboxTab === "crystal" && <CrystalPrismChart />}
            {activeSandboxTab === "wadeai" && <WadeAiPlayground />}
            {activeSandboxTab === "digitaltwin" && <DigitalTwinViewport />}
          </div>
        </section>

        {/* Verified Codebases Matrix */}
        <ProjectsMatrix currentMode={mode} />

        {/* Contact Terminal & Master CV Download Vault */}
        <ContactTerminal mode={mode} />
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/90 py-8 px-4 text-center font-mono text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Walshwade Chokwe. All Systems Nominal. Engineered on Omarchy Linux.</p>
          <p className="text-[11px] text-slate-400">
            Next.js 16 + React 19 + Tailwind CSS + Three.js + View Transitions API
          </p>
        </div>
      </footer>
    </div>
  );
}
