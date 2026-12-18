import { ShieldCheck } from "lucide-react";
import { CAPABILITIES, CREDENTIAL_PILLS } from "@/data/profile";

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-t border-white/[0.1] py-14"
    >
      <div className="mb-8 space-y-2">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand-cyan">
          03 · Capabilities
        </p>
        <h2
          id="capabilities-heading"
          className="text-2xl font-semibold tracking-tight text-brand-white"
        >
          Core Engineering Stack &amp; Disciplines
        </h2>
        <p className="max-w-[60ch] text-sm leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
          High-level technical breadth across application engineering, financial integrations, and resilient infrastructure. Detailed work history and certifications are shared via approved CV requests.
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

      <div className="mt-6 rounded-2xl border border-white/[0.12] bg-brand-slate/70 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-brand-cyan">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Credentials</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {CREDENTIAL_PILLS.map((pill) => (
              <span
                key={pill}
                className="glass-sheen rounded-full border border-white/[0.16] px-3 py-1 font-mono text-[11px] text-brand-white"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
