import { CAPABILITIES } from "@/data/profile";
import { ResourceId } from "@/lib/accessResources";
import { AchievementsChest } from "./AchievementsChest";
import { Mode } from "./ModeToggle";

interface CapabilitiesSectionProps {
  mode: Mode;
  onRequestAccess: (resource: ResourceId) => void;
}

export function CapabilitiesSection({
  mode,
  onRequestAccess,
}: CapabilitiesSectionProps) {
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
          Technical breadth across backend engineering, financial integrations, resilient infrastructure, and verified learning milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CAPABILITIES.map((group) => (
          <div
            key={group.domain}
            className="rounded-2xl border border-white/[0.12] bg-brand-slate/75 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:border-brand-cyan/45"
          >
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-brand-cyan">
              {group.domain}
            </h3>
            <ul className="mt-3.5 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-white/[0.12] bg-brand-black/60 px-2.5 py-1 font-mono text-[11px] text-brand-white"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <AchievementsChest mode={mode} onRequestAccess={onRequestAccess} />
    </section>
  );
}
