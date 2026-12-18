"use client";

import { useState } from "react";
import {
  Database,
  Monitor,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { CAPABILITIES, CapabilityGroup, StackTool } from "@/data/profile";
import { ResourceId } from "@/lib/accessResources";
import { AchievementsChest } from "./AchievementsChest";
import { Mode } from "./ModeToggle";

interface CapabilitiesSectionProps {
  mode: Mode;
  onRequestAccess: (resource: ResourceId) => void;
}

const LAYER_ICONS: Record<CapabilityGroup["icon"], typeof Monitor> = {
  interface: Monitor,
  services: Server,
  data: Database,
  security: ShieldCheck,
};

function findTool(
  name: string
): { group: CapabilityGroup; tool: StackTool } | null {
  for (const group of CAPABILITIES) {
    const tool = group.tools.find((t) => t.name === name);
    if (tool) return { group, tool };
  }
  return null;
}

export function CapabilitiesSection({
  mode,
  onRequestAccess,
}: CapabilitiesSectionProps) {
  const [selectedToolName, setSelectedToolName] = useState<string | null>(null);

  const defaultToolName =
    mode === "fullstack" ? "FastAPI" : "Network Automation";
  const activeEntry =
    findTool(selectedToolName ?? defaultToolName) ??
    findTool(defaultToolName) ?? {
      group: CAPABILITIES[0],
      tool: CAPABILITIES[0].tools[0],
    };

  const totalTools = CAPABILITIES.reduce((acc, g) => acc + g.tools.length, 0);

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-t border-white/[0.1] py-14"
    >
      <div className="mb-8 space-y-2">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand-cyan">
          03 · Capabilities &amp; Progress
        </p>
        <h2
          id="capabilities-heading"
          className="text-2xl font-semibold tracking-tight text-brand-white"
        >
          Core Engineering Stack &amp; My Learning Progress
        </h2>
        <p className="max-w-[60ch] text-sm leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
          Architectural stack from client interface down to hardened infrastructure, paired with verified learning milestones.
        </p>
      </div>

      {/* Layered Systems Blueprint */}
      <div className="rounded-2xl border border-white/[0.14] bg-brand-slate/80 p-6 shadow-xl shadow-brand-black/75 backdrop-blur-md sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_48px_-20px_rgba(5,8,11,0.92)]">
        {/* Blueprint Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-brand-white">
              Layered Systems Blueprint
            </h3>
            <span className="rounded-none border border-white/[0.14] border-l-2 border-l-brand-cyan bg-transparent px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brand-cyan">
              {mode === "fullstack" ? "Full-Stack & FinTech" : "Network & ICT Ops"}
            </span>
          </div>

          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8ea4b8] tabular-nums">
            {CAPABILITIES.length} Layers · {totalTools} Capabilities
          </span>
        </div>

        {/* Stacked Architectural Layers with Vertical Bus Rail */}
        <ol className="relative mt-5 space-y-3.5 before:pointer-events-none before:absolute before:top-6 before:bottom-6 before:left-[17px] before:hidden before:w-px before:bg-white/[0.12] sm:before:block">
          {CAPABILITIES.map((group) => {
            const Icon = LAYER_ICONS[group.icon];
            const isPrimaryLayer = group.primaryModes.includes(mode);

            return (
              <li key={group.domain} className="relative sm:pl-11">
                {/* Vertical rail layer node (desktop / sm+) */}
                <span
                  aria-hidden="true"
                  className={`absolute top-5 left-0 hidden h-[35px] w-[35px] items-center justify-center rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-colors sm:flex ${
                    isPrimaryLayer
                      ? "border-brand-cyan/60 bg-brand-black text-brand-cyan shadow-[0_0_16px_-6px_rgba(0,180,240,0.75)]"
                      : "border-white/[0.14] bg-brand-black/80 text-[#8ea4b8]"
                  }`}
                >
                  {group.index}
                </span>

                {/* Layer Card */}
                <div
                  className={`rounded-xl border p-4 transition-colors sm:p-5 ${
                    isPrimaryLayer
                      ? "border-brand-cyan/35 bg-brand-black/75 hover:border-brand-cyan/60"
                      : "border-white/[0.1] bg-brand-black/55 hover:border-white/[0.2]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold text-brand-cyan sm:hidden">
                          {group.index}
                        </span>
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isPrimaryLayer ? "text-brand-cyan" : "text-[#8ea4b8]"
                          }`}
                          aria-hidden="true"
                        />
                        <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-brand-white">
                          {group.domain}
                        </h4>
                        <span className="font-mono text-[10px] text-[#8ea4b8]">
                          / {group.layer}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#c8d7e3]">
                        {group.scope}
                      </p>
                    </div>

                    {isPrimaryLayer && (
                      <span className="shrink-0 rounded-none border border-white/[0.14] border-l-2 border-l-brand-cyan bg-transparent px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-brand-cyan">
                        Focus Layer
                      </span>
                    )}
                  </div>

                  {/* Full-width interactive capability cells */}
                  <div
                    role="group"
                    aria-label={`${group.domain} capabilities`}
                    className="mt-3.5 grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                  >
                    {group.tools.map((tool) => {
                      const isSelected = activeEntry.tool.name === tool.name;
                      const matchesMode = tool.modes.includes(mode);

                      return (
                        <button
                          key={tool.name}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedToolName(tool.name)}
                          className={`flex-1 rounded-md border px-2.5 py-1.5 text-center font-mono text-[11px] transition-colors sm:min-w-[fit-content] ${
                            isSelected
                              ? "border-brand-cyan bg-brand-cyan font-semibold text-brand-black"
                              : matchesMode
                              ? "border-brand-cyan/30 bg-brand-slate/85 text-brand-white hover:border-brand-cyan hover:text-brand-cyan"
                              : "border-white/[0.1] bg-brand-slate/50 text-[#8ea4b8] hover:border-white/[0.28] hover:text-brand-white"
                          }`}
                        >
                          {tool.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Live Production Usage Inspector */}
        <div
          aria-live="polite"
          className="mt-4 rounded-xl border border-brand-cyan/30 bg-brand-black/85 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-brand-cyan">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Layer {activeEntry.group.index} · {activeEntry.tool.name}
              </span>
            </span>
            <span className="text-[#8ea4b8]">
              Select any capability to inspect production usage
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-white">
            {activeEntry.tool.usage}
          </p>
        </div>
      </div>

      <AchievementsChest mode={mode} onRequestAccess={onRequestAccess} />
    </section>
  );
}
