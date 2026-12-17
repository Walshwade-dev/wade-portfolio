"use client";

import { ArrowRight, Play, Layers } from "lucide-react";
import { Mode } from "./ModeToggle";

interface HeroProps {
  mode: Mode;
}

export function Hero({ mode }: HeroProps) {
  const isFS = mode === "fullstack";

  return (
    <section className="relative pt-12 pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Positioning & Verified Proof */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>
              {isFS
                ? "PYTHON/FASTAPI • TYPESCRIPT/NEXT.JS • POSTGRESQL • M-PESA DARAJA"
                : "CISCO NETMIKO • SOPHOS REST API • AGENTLESS LAN OPS • WEIGHBRIDGE ICT"}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Engineering Reliable <br />
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
              {isFS ? "Backend, FinTech & AI Systems" : "Networks & Field Operations"}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {isFS ? (
              <>
                Software &amp; Systems Engineer building tested production software with{" "}
                <strong className="text-cyan-300 font-semibold">Python/FastAPI</strong>,{" "}
                <strong className="text-blue-300 font-semibold">TypeScript/Next.js</strong>, and{" "}
                <strong className="text-indigo-300 font-semibold">PostgreSQL</strong>. Creator of live{" "}
                <strong className="text-teal-300 font-semibold">weighbridge analytics pipelines</strong>,{" "}
                <strong className="text-cyan-300 font-semibold">M-Pesa Daraja</strong> wholesale systems, and{" "}
                <code className="text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded">wade-ai</code> (zero-trust MCP review gateway).
              </>
            ) : (
              <>
                Hands-on ICT Technician &amp; Systems Engineer specializing in{" "}
                <strong className="text-emerald-300 font-semibold">Cisco Netmiko VLAN automation</strong>,{" "}
                <strong className="text-teal-300 font-semibold">Sophos Firewall integration</strong>, and{" "}
                <strong className="text-amber-300 font-semibold">agentless LAN patch remediation</strong>.
                Currently maintaining static &amp; mobile highway weighbridge ICT operations and deputizing for the Technical Manager at Danka Africa (K) Ltd.
              </>
            )}
          </p>

          {/* Verified Metrics HUD */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">AUTOMATED TESTS</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">315+</div>
              <div className="text-[10px] text-slate-400 font-mono">192 wade-ai + 123 NETOPS</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">SHIPPED COMMITS</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400">233+</div>
              <div className="text-[10px] text-slate-400 font-mono">report-app &amp; compiler</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">FINTECH &amp; PRIVACY</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-400">DARAJA</div>
              <div className="text-[10px] text-slate-400 font-mono">STK Push + Kenya DPA 2019</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 font-mono">ACCREDITATION</div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400">ICTA</div>
              <div className="text-[10px] text-slate-400 font-mono">BSc. Math &amp; CS • Ch. 6</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-3">
            <a
              href="#projects-matrix"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Layers className="w-4 h-4" />
              <span>Explore Case Studies</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#interactive-simulators"
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all"
            >
              <Play className="w-4 h-4 text-cyan-400 fill-current" />
              <span>Try Interactive Demos</span>
            </a>
          </div>
        </div>

        {/* Right Column: Verified Engineering Summary Terminal */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-950 p-1 shadow-2xl border border-slate-700/80 backdrop-blur-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 rounded-t-xl border-b border-slate-800 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-slate-300 font-semibold">walshwade@nairobi: ~/Projects</span>
              </div>
              <span className="text-[10px] text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/50">
                VERIFIED REPOS
              </span>
            </div>

            <div className="p-4 font-mono text-xs text-slate-300 space-y-3 bg-slate-950/95 rounded-b-xl min-h-[330px] overflow-x-auto">
              <div>
                <span className="text-emerald-400">walshwade@nairobi</span>:
                <span className="text-cyan-400">~</span>$ cat profile_summary.txt
              </div>

              <div className="text-slate-400 space-y-1.5 pl-2 border-l-2 border-slate-800">
                <p>
                  [+] <span className="text-white">Active Focus:</span>{" "}
                  <span className="text-cyan-300 font-bold">
                    {isFS ? "Software & Systems Engineering" : "ICT Infrastructure & NetOps"}
                  </span>
                </p>
                <p>
                  [+] <span className="text-white">Flagship Repositories:</span>
                </p>
                <p className="text-[11px] text-slate-400 pl-3 leading-relaxed">
                  - <span className="text-blue-300 font-semibold">report-compiler + report-app:</span> 233+ commits (Live Netlify)
                  <br />
                  - <span className="text-amber-300 font-semibold">the-gem:</span> M-Pesa Daraja STK + Kenya DPA 2019 (32 commits)
                  <br />
                  - <span className="text-emerald-300 font-semibold">NETOPS:</span> Cisco Netmiko + Sophos + Patch Queue (123 tests)
                  <br />
                  - <span className="text-cyan-300 font-semibold">wade-ai:</span> Deterministic Policy &amp; MCP Server (192 tests)
                  <br />
                  - <span className="text-purple-300 font-semibold">ruth-cms:</span> Next.js + Prisma + PostgreSQL CMS
                </p>
                <p>
                  [+] <span className="text-white">Education:</span> BSc. Mathematics &amp; Computer Science (KU)
                </p>
                <p>
                  [+] <span className="text-white">Statutory:</span> ICTA Graduate • ISC2 CC (D2 &amp; D3) • Ch. 6 Ready
                </p>
              </div>

              <div className="pt-1">
                <span className="text-emerald-400">walshwade@nairobi</span>:
                <span className="text-cyan-400">~</span>${" "}
                <span className="text-yellow-300">
                  {isFS ? "pytest wade-ai/tests --q" : "pytest NETOPS/backend/tests --q"}
                </span>
              </div>

              <div className="text-[11px] bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 font-mono text-emerald-400 space-y-0.5">
                {isFS ? (
                  <>
                    <p className="text-cyan-300">PolicyEngine (&lt;1ms AST gate) + SHA-256 TOCTOU + MCP</p>
                    <p className="text-white font-semibold">192 passed • zero-port Telegram HITL approval</p>
                  </>
                ) : (
                  <>
                    <p className="text-cyan-300">Agentless LAN scan + Scheduled Remediation + VLAN 90</p>
                    <p className="text-white font-semibold">123 passed • 1-command simulation demo ready</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
