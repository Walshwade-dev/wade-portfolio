"use client";

import { Terminal, Shield, Cpu, Activity, ArrowRight, Play, Server, Layers } from "lucide-react";
import { Mode } from "./ModeToggle";

interface HeroProps {
  mode: Mode;
}

export function Hero({ mode }: HeroProps) {
  const isFS = mode === "fullstack";

  return (
    <section className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Mission & Identity */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>
              {isFS
                ? "MISSION: Autonomous Multi-Agent Gateways & Full-Stack Systems"
                : "MISSION: Zero-Touch Enterprise Network Automation & Incident Quarantine"}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Engineering Production <br />
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
              {isFS ? "AI Gateways & Digital Twins" : "Networks & Resilient Systems"}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {isFS ? (
              <>
                I engineer deterministic, high-throughput software architectures combining{" "}
                <strong className="text-cyan-300 font-semibold">Python/FastAPI</strong>,{" "}
                <strong className="text-blue-300 font-semibold">Next.js & TypeScript</strong>,{" "}
                <strong className="text-indigo-300 font-semibold">PostgreSQL</strong>, and{" "}
                <strong className="text-teal-300 font-semibold">Three.js 3D Web Telemetry</strong>.
                Architect of <code className="text-cyan-300 bg-cyan-950/60 px-1 py-0.5 rounded">wade-ai</code> (deterministic policy gatekeeper) and Kenya weighbridge automation suites.
              </>
            ) : (
              <>
                Hands-on ICT Technician & Network Engineer specializing in{" "}
                <strong className="text-emerald-300 font-semibold">Cisco Netmiko automated VLAN steering</strong>,{" "}
                <strong className="text-teal-300 font-semibold">Sophos Firewall REST isolation</strong>, and{" "}
                <strong className="text-amber-300 font-semibold">agentless LAN vulnerability assessment</strong>.
                Proven experience keeping enterprise weighbridge corridors, enterprise switches, and fiber uplinks at 99.98% uptime.
              </>
            )}
          </p>

          {/* Quick Metrics HUD */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">AUTOMATED TESTS</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">100% PASS</div>
              <div className="text-[10px] text-slate-500 font-mono">109/109 NetOps + PyTest</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">GATEWAY LATENCY</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400">&lt; 0.8 ms</div>
              <div className="text-[10px] text-slate-500 font-mono">Deterministic PreTool Hook</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">DAILY VEHICLES</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-400">12,400+</div>
              <div className="text-[10px] text-slate-500 font-mono">Juja & Kanyonyo Corridors</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">VLAN 90 QUARANTINE</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400">1-CLICK</div>
              <div className="text-[10px] text-slate-500 font-mono">Zero-Touch Automation</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <a
              href="#interactive-simulators"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Live Sandboxes</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#projects-matrix"
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all"
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Explore Code Repositories</span>
            </a>
          </div>
        </div>

        {/* Right Column: Live Interactive Command Terminal HUD */}
        <div className="lg:col-span-5">
          <div className="relative group rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-950 p-1 shadow-2xl border border-slate-700/80 backdrop-blur-2xl transition-transform duration-500 hover:scale-[1.01]">
            {/* Top Bar of Window */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 rounded-t-xl border-b border-slate-800 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-slate-300 font-semibold">wadeace@omarchy: ~/Projects</span>
              </div>
              <span className="text-[10px] text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/50">
                ACTIVE SESSION
              </span>
            </div>

            {/* Terminal Body */}
            <div className="p-4 font-mono text-xs text-slate-300 space-y-3 bg-slate-950/90 rounded-b-xl min-h-[340px] overflow-x-auto">
              <div>
                <span className="text-emerald-400">wadeace@omarchy</span>:
                <span className="text-cyan-400">~</span>$ wadeos --telemetry --detailed
              </div>

              <div className="text-slate-400 space-y-1 pl-2 border-l-2 border-slate-800">
                <p>
                  [+] <span className="text-white">Active Profile:</span>{" "}
                  <span className="text-cyan-300 font-bold">
                    {isFS ? "Full-Stack Software & AI Architect" : "ICT Network & Infrastructure Lead"}
                  </span>
                </p>
                <p>
                  [+] <span className="text-white">Core Repositories:</span>
                </p>
                <p className="text-[11px] text-slate-400 pl-4">
                  - <span className="text-cyan-300 font-semibold">wade-ai:</span> Deterministic Multi-Agent Gateway (100% tests)
                  <br />
                  - <span className="text-emerald-300 font-semibold">netops:</span> Cisco Netmiko + Sophos API Orchestrator
                  <br />
                  - <span className="text-blue-300 font-semibold">report-compiler:</span> 3D Crystal Prism Weighbridge Engine
                  <br />
                  - <span className="text-amber-300 font-semibold">onion-sales:</span> Wakulima POS (Kenya DPA 2019 Compliant)
                  <br />
                  - <span className="text-purple-300 font-semibold">ruth-cms:</span> Modern Next.js Enterprise CMS
                </p>
                <p>
                  [+] <span className="text-white">Environment:</span> Omarchy Linux / Hyprland 0.47 / Wayland
                </p>
                <p>
                  [+] <span className="text-white">Security:</span> Deterministic PreToolUse AST Validation Active
                </p>
              </div>

              <div className="pt-2">
                <span className="text-emerald-400">wadeace@omarchy</span>:
                <span className="text-cyan-400">~</span>${" "}
                <span className="text-yellow-300">
                  {isFS ? "pytest -v ./wade-ai/tests" : "python3 -m netops.core --simulate"}
                </span>
              </div>

              <div className="text-[11px] bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 font-mono text-emerald-400 space-y-0.5">
                {isFS ? (
                  <>
                    <p className="text-cyan-300">test_gateway_policy.py::test_strict_scope PASSED [33%]</p>
                    <p className="text-cyan-300">test_mcp_sandbox.py::test_intercept_unauthorized PASSED [66%]</p>
                    <p className="text-emerald-300 font-bold">test_performance.py::test_sub_millisecond PASSED [100%]</p>
                    <p className="text-white font-semibold pt-1">==== 12 passed in 0.18s (Deterministic zero-leak) ====</p>
                  </>
                ) : (
                  <>
                    <p className="text-emerald-300">[NETOPS] Scanning 192.168.10.0/24 ... Found 42 endpoints</p>
                    <p className="text-amber-300">[ALERT] Host 192.168.10.87 flagged: SMBv1 MS17-010 Exploit</p>
                    <p className="text-cyan-300">[ACTION] Cisco C2960 port Gi0/14 steered to VLAN 90 (Quarantine)</p>
                    <p className="text-emerald-300 font-bold">[SYNC] Sophos XG Firewall API: Isolation rule pushed (200 OK)</p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 text-slate-500 pt-1">
                <span className="w-2 h-4 bg-cyan-400 animate-pulse inline-block" />
                <span className="text-[11px]">Type 'help' or click any interactive sandbox below</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
